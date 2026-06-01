import { env } from "../config/env.js";

function hasNvidia() {
  return Boolean(process.env.NVIDIA_API_KEY);
}

function getCandidateModelNames() {
  return [
    env.nvidiaModel,
    "meta/llama-3.1-8b-instruct",
    "meta/llama-3.1-70b-instruct",
    "meta/llama-3.3-70b-instruct",
    "nvidia/llama-3.1-nemotron-ultra-253b-v1"
  ].filter((model, index, models) => model && models.indexOf(model) === index);
}

async function generateWithNvidia(prompt, { maxTokens = 5000, temperature = 0.25, json = false } = {}) {
  let lastError;
  const timeoutMs = Number(process.env.NVIDIA_TIMEOUT_MS || 45000);

  for (const modelName of getCandidateModelNames()) {
    if (!hasNvidia()) return null;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), timeoutMs);
      const response = await fetch(`${env.nvidiaBaseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${process.env.NVIDIA_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: modelName,
          temperature,
          max_tokens: maxTokens,
          messages: [
            {
              role: "user",
              content: prompt
            }
          ]
        })
      });
      clearTimeout(timeout);

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`NVIDIA API ${response.status}: ${text}`);
      }

      const data = await response.json();
      return { text: data.choices?.[0]?.message?.content || "", modelName };
    } catch (error) {
      lastError = error;
      const message = error.message || "";
      const modelUnavailable = message.includes("404") || message.includes("not found") || message.includes("not supported");
      console.warn(`NVIDIA model ${modelName} failed:`, message);
      if (!modelUnavailable) throw error;
    }
  }

  throw lastError;
}

function parseJson(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text?.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    try {
      return JSON.parse(match[0]);
    } catch {
      return fallback;
    }
  }
}

function normalizeArray(value) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

async function structuredCompletion({ system, user, schema, fallback, maxTokens = 5000 }) {
  if (!hasNvidia()) return { ...fallback, aiProvider: "local-fallback" };

  try {
    const prompt = [
      system,
      "",
      "Return only valid JSON. Do not include markdown fences, comments, or extra text.",
      `JSON shape to follow: ${JSON.stringify(schema.schema)}`,
      "",
      user
    ].join("\n");

    const result = await generateWithNvidia(prompt, { maxTokens, json: true });
    const text = result.text;

    return {
      ...parseJson(text, fallback),
      aiProvider: "nvidia",
      model: result.modelName
    };
  } catch (error) {
    console.warn("NVIDIA generation failed, using local fallback:", error.message);
    return {
      ...fallback,
      aiProvider: "local-fallback",
      generationError: "NVIDIA generation failed. Check NVIDIA_API_KEY, NVIDIA_MODEL, and NVIDIA_BASE_URL."
    };
  }
}

const topicsSchema = {
  name: "syllabus_topics",
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      topics: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            title: { type: "string" },
            chapter: { type: "string" },
            description: { type: "string" },
            order: { type: "integer" },
            difficulty: { type: "string", enum: ["beginner", "intermediate", "advanced"] }
          },
          required: ["title", "chapter", "description", "order", "difficulty"]
        }
      }
    },
    required: ["topics"]
  }
};

const studyContentSchema = {
  name: "study_content",
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      notes: { type: "string" },
      summary: { type: "string" },
      formulas: { type: "array", items: { type: "string" } },
      flashcards: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            front: { type: "string" },
            back: { type: "string" }
          },
          required: ["front", "back"]
        }
      },
      mcqs: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            question: { type: "string" },
            options: { type: "array", items: { type: "string" } },
            answer: { type: "string" },
            explanation: { type: "string" }
          },
          required: ["question", "options", "answer", "explanation"]
        }
      },
      subjectiveQuestions: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            question: { type: "string" },
            modelAnswer: { type: "string" }
          },
          required: ["question", "modelAnswer"]
        }
      }
    },
    required: ["notes", "summary", "formulas", "flashcards", "mcqs", "subjectiveQuestions"]
  }
};

const quizSchema = {
  name: "quiz",
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      questions: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            question: { type: "string" },
            options: { type: "array", items: { type: "string" } },
            answer: { type: "string" },
            explanation: { type: "string" }
          },
          required: ["question", "options", "answer", "explanation"]
        }
      }
    },
    required: ["questions"]
  }
};

function usefulLines(text) {
  return text
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length > 8 && !/^page\s+\d+/i.test(line));
}

function localTopicFallback(rawText) {
  const unitLines = usefulLines(rawText).filter((line) => /unit|module|chapter|course content|syllabus/i.test(line));
  const source = unitLines.length ? unitLines : usefulLines(rawText);
  return {
    topics: source.slice(0, 16).map((line, index) => ({
      title: line.slice(0, 110),
      chapter: /unit\s*[-:]?\s*\d+/i.test(line) ? line.match(/unit\s*[-:]?\s*\d+/i)[0] : `Chapter ${index + 1}`,
      description: line,
      order: index + 1,
      difficulty: index < 4 ? "beginner" : "intermediate"
    }))
  };
}

function buildLocalStudyContent(topic, difficulty, context) {
  const topicText = context || topic;
  const relatedLines = usefulLines(topicText).slice(0, 8);
  const cleanTopic = topic.replace(/\s+/g, " ").trim();
  const coreIdeas = relatedLines.length
    ? relatedLines.map((line) => `- ${line}`).join("\n")
    : `- Definition and scope of ${cleanTopic}\n- Important assumptions, laws, derivations, and applications\n- Typical exam problems and common mistakes`;

  const notes = [
    `# ${cleanTopic}`,
    "",
    "## 1. What You Must Understand",
    `${cleanTopic} should be studied as a connected group of definitions, laws, derivations, numerical methods, and practical applications. Start by identifying the physical meaning of each term, then connect it to formulas and solved problems.`,
    "",
    "## 2. Syllabus-Focused Subtopics",
    coreIdeas,
    "",
    "## 3. Core Theory",
    `For ${difficulty} level preparation, learn the standard definitions, assumptions, governing principles, and step-by-step derivations related to ${cleanTopic}. Pay attention to units, sign conventions, diagrams, boundary conditions, and where each formula can or cannot be used.`,
    "",
    "## 4. Problem-Solving Method",
    "1. Read the question and list all given data with units.",
    "2. Draw a clean diagram if the topic involves geometry, forces, stress, strain, motion, circuits, or flow.",
    "3. Choose the governing law or equation from the syllabus subtopic.",
    "4. Substitute values carefully and keep units consistent.",
    "5. Check whether the final answer is physically reasonable.",
    "",
    "## 5. Common Exam Mistakes",
    "- Memorising formulas without conditions of validity.",
    "- Mixing units or skipping diagrams.",
    "- Ignoring assumptions such as linearity, small deformation, ideal behaviour, or equilibrium.",
    "- Writing final answers without explanation in long-answer questions.",
    "",
    "## 6. Revision Checklist",
    `After studying ${cleanTopic}, you should be able to define key terms, derive major formulas, solve numerical examples, answer conceptual MCQs, and explain real-world applications.`
  ].join("\n");

  const formulas = [
    "Write down the main governing equations from your lecture notes for this topic.",
    "Include units beside every variable before solving numerical problems.",
    "Revise assumptions and limitations for each formula."
  ];

  const mcqs = [
    {
      question: `What is the best first step when solving a numerical problem from ${cleanTopic}?`,
      options: ["List given data with units", "Guess the formula", "Write the final answer first", "Ignore the diagram"],
      answer: "List given data with units",
      explanation: "Clear data and units prevent most calculation and formula-selection mistakes."
    },
    {
      question: `Why are assumptions important in ${cleanTopic}?`,
      options: ["They define when a formula is valid", "They make units unnecessary", "They replace derivations", "They remove the need for examples"],
      answer: "They define when a formula is valid",
      explanation: "Most engineering and science formulas work only under specific assumptions."
    },
    {
      question: `Which practice method is most effective for ${cleanTopic}?`,
      options: ["Solve varied problems and review mistakes", "Only reread headings", "Skip derivations", "Memorise answers"],
      answer: "Solve varied problems and review mistakes",
      explanation: "Active problem solving builds transfer, speed, and exam confidence."
    },
    {
      question: `In a long-answer question from ${cleanTopic}, what should come after the definition?`,
      options: ["Explanation of principles and assumptions", "A random final answer", "Only a heading", "Unrelated examples"],
      answer: "Explanation of principles and assumptions",
      explanation: "A strong answer moves from definition to principle, derivation or reasoning, and then application."
    },
    {
      question: `What is the main purpose of drawing diagrams in ${cleanTopic}?`,
      options: ["To visualise variables and conditions", "To decorate the answer", "To avoid calculations", "To replace theory"],
      answer: "To visualise variables and conditions",
      explanation: "Diagrams clarify forces, geometry, directions, constraints, and relationships between quantities."
    },
    {
      question: `Which habit improves accuracy in ${cleanTopic}?`,
      options: ["Checking dimensions and units", "Skipping intermediate steps", "Changing symbols randomly", "Using only memory"],
      answer: "Checking dimensions and units",
      explanation: "Dimensional checks often reveal wrong formulas, substitutions, or arithmetic errors."
    },
    {
      question: `When should a formula from ${cleanTopic} not be used?`,
      options: ["When the assumptions do not match the problem", "Whenever the problem has numbers", "When units are given", "When the topic is in the syllabus"],
      answer: "When the assumptions do not match the problem",
      explanation: "Formula validity depends on assumptions such as equilibrium, linearity, idealisation, or boundary conditions."
    },
    {
      question: `What does exam-ready understanding of ${cleanTopic} include?`,
      options: ["Concepts, formulas, applications, and problem practice", "Only memorised definitions", "Only solved examples", "Only video watching"],
      answer: "Concepts, formulas, applications, and problem practice",
      explanation: "Good preparation combines conceptual understanding with repeated application."
    }
  ];

  return {
    notes,
    summary: `${cleanTopic} requires clear concepts, correct formulas, careful units, and repeated practice with conceptual and numerical questions.`,
    formulas,
    flashcards: [
      { front: `What should you learn first in ${cleanTopic}?`, back: "Definitions, assumptions, symbols, units, and the main governing principle." },
      { front: "How should you revise this topic before an exam?", back: "Review formulas, solve representative problems, and explain the reasoning behind each step." },
      { front: "What makes a long-answer response strong?", back: "A definition, diagram if needed, derivation or explanation, example, and final conclusion." },
      { front: `How do you avoid mistakes in ${cleanTopic}?`, back: "Track units, state assumptions, draw diagrams, and verify the final answer." },
      { front: "What should every formula revision include?", back: "Meaning of symbols, units, assumptions, and one example where the formula is used." },
      { front: "What is active recall?", back: "Testing yourself without looking at notes, then correcting gaps immediately." }
    ],
    mcqs,
    subjectiveQuestions: [
      {
        question: `Explain the fundamental concepts of ${cleanTopic} with a neat structure.`,
        modelAnswer: `Begin with definitions and assumptions, describe the governing principle, derive or state important formulas with units, then explain one practical application and one common exam problem type.`
      },
      {
        question: `Write a step-by-step method to solve problems from ${cleanTopic}.`,
        modelAnswer: "List given data, draw a diagram, select the correct law or formula, substitute values with units, calculate carefully, and verify the physical meaning of the answer."
      },
      {
        question: `Discuss the common mistakes students make while studying ${cleanTopic}.`,
        modelAnswer: "Common mistakes include memorising formulas without assumptions, mixing units, skipping diagrams, ignoring sign conventions, and not connecting derivations to numerical problems."
      },
      {
        question: `Describe the role of assumptions in ${cleanTopic}.`,
        modelAnswer: "Assumptions simplify real systems into solvable models. They define when a law, equation, or derivation is valid and help decide whether the final answer is physically meaningful."
      },
      {
        question: `Create a revision plan for mastering ${cleanTopic} before an exam.`,
        modelAnswer: "First revise definitions and formulas, then solve easy examples, move to mixed numerical and conceptual questions, review mistakes, and finish with timed practice."
      }
    ],
    aiProvider: "local-fallback"
  };
}

function buildLocalQuiz(topic, count) {
  const base = buildLocalStudyContent(topic, "intermediate", "").mcqs;
  const questions = Array.from({ length: Math.min(Number(count) || 8, 12) }, (_, index) => {
    const source = base[index % base.length];
    return {
      ...source,
      question: index < base.length ? source.question : `${topic}: ${source.question}`
    };
  });
  return { questions, aiProvider: "local-fallback" };
}

export async function extractTopicsFromSyllabus(rawText) {
  return structuredCompletion({
    schema: topicsSchema,
    fallback: localTopicFallback(rawText),
    system: "You are an academic syllabus analyst. Extract clean chapter-wise learning topics from noisy university syllabus text.",
    user: [
      "Return only important study topics. Merge broken lines. Preserve unit names, hours, and topic scope when available.",
      "Do not include administrative text, textbook lists, course outcomes, or assessment rules unless they contain study topics.",
      "",
      rawText.slice(0, 14000)
    ].join("\n"),
    maxTokens: 2500
  });
}

export async function generateStudyContent({ topic, difficulty = "intermediate", context = "" }) {
  const fallback = buildLocalStudyContent(topic, difficulty, context);

  const result = await structuredCompletion({
    schema: studyContentSchema,
    fallback,
    system: [
      "You are DAN, an expert university tutor and exam coach.",
      "Generate accurate, detailed, syllabus-grounded study material.",
      "Use Markdown inside the notes string. Do not invent facts outside the syllabus context unless they are standard academic knowledge for the topic.",
      "Make the content useful for a student preparing for semester exams."
    ].join(" "),
    user: [
      `Topic: ${topic}`,
      `Difficulty: ${difficulty}`,
      "",
      "Syllabus/context:",
      context || "No syllabus context was retrieved. Use standard academic coverage for this topic.",
      "",
      "Requirements:",
      "- Notes must be detailed and organized with headings.",
      "- Include definitions, key concepts, derivations or formulas when relevant, applications, solved-problem strategy, common mistakes, and revision checklist.",
      "- Generate 8 high-quality MCQs with four options each.",
      "- Generate 5 subjective/long-answer questions with model answers.",
      "- Generate 6 flashcards.",
      "- Keep answers exam-focused and specific to the topic."
    ].join("\n"),
    maxTokens: 3200
  });

  const formulas = normalizeArray(result.formulas);
  const flashcards = normalizeArray(result.flashcards);
  const mcqs = normalizeArray(result.mcqs).filter((item) => normalizeArray(item.options).length >= 4);
  const subjectiveQuestions = normalizeArray(result.subjectiveQuestions);

  return {
    notes: result.notes || fallback.notes,
    summary: result.summary || fallback.summary,
    formulas: formulas.length ? formulas : fallback.formulas,
    flashcards: flashcards.length ? flashcards : fallback.flashcards,
    mcqs: mcqs.length ? mcqs : fallback.mcqs,
    subjectiveQuestions: subjectiveQuestions.length ? subjectiveQuestions : fallback.subjectiveQuestions,
    aiProvider: result.aiProvider,
    model: result.model,
    generationError: result.generationError
  };
}

export async function generateQuiz({ topic, difficulty = "intermediate", count = 8, context = "" }) {
  const fallback = buildLocalQuiz(topic, count);
  const result = await structuredCompletion({
    schema: quizSchema,
    fallback,
    system: "You are an exam setter. Create challenging, unambiguous MCQs that test understanding, application, and common mistakes.",
    user: [
      `Topic: ${topic}`,
      `Difficulty: ${difficulty}`,
      `Number of questions: ${count}`,
      "",
      "Syllabus/context:",
      context || "No syllabus context was retrieved. Use standard academic coverage for this topic.",
      "",
      "Each question needs exactly four plausible options, one exact answer matching an option, and a concise explanation."
    ].join("\n"),
    maxTokens: 1800
  });

  const questions = normalizeArray(result.questions).filter((item) => normalizeArray(item.options).length >= 4);

  return {
    questions: questions.length ? questions : fallback.questions,
    aiProvider: result.aiProvider,
    model: result.model,
    generationError: questions.length ? result.generationError : result.generationError || "AI returned no valid quiz questions; local fallback questions were used."
  };
}

export async function tutorReply({ topic, message, context = "", history = [] }) {
  if (!hasNvidia()) {
    return buildLocalStudyContent(topic || "this topic", "intermediate", context).summary;
  }

  const prompt = [
    "You are DAN, a patient tutor. Use the retrieved syllabus context and explain clearly with examples, formulas when useful, and exam-focused steps.",
    "Format every answer in clean Markdown with short sections and separated lines.",
    "Use this structure unless the student's question needs something simpler:",
    "## Quick Answer",
    "- 2 to 4 bullet points.",
    "",
    "## Step-by-Step Explanation",
    "1. First point with a short paragraph.",
    "2. Second point with a short paragraph.",
    "3. Third point with a short paragraph.",
    "",
    "## Example",
    "- Give one simple example if useful.",
    "",
    "## Exam Tips",
    "- Give 2 to 3 concise exam-focused tips.",
    "",
    "Rules: Put a blank line between sections. Do not write one long paragraph. Do not use inline numbering like '1. ... 2. ...' in the same line.",
    "",
    `Topic: ${topic}`,
    `Context: ${context}`,
    "",
    "Recent conversation:",
    ...history.slice(-4).map((item) => `${item.role}: ${item.content.slice(0, 600)}`),
    "",
    `Student: ${message}`
  ].join("\n");

  const response = await generateWithNvidia(prompt, { maxTokens: 1000, temperature: 0.25 });
  return response.text || "I could not generate a response right now.";
}
