
const STORAGE_KEY = "pe-transport-cbt-simulator-csv-v2";

const handbookPath = "Reference Handbook/pe-civ-handbook-2-2.pdf";
const codes = [
  { id: "gdhs", title: "AASHTO GDHS-7", path: "Design Codes and Standards/AASHTO GDHS-7.pdf" },
  { id: "gdps", title: "AASHTO GDPS-4-M", path: "Design Codes and Standards/AASHTO GDPS-4-M.pdf" },
  { id: "hsm", title: "AASHTO HSM-1", path: "Design Codes and Standards/AASHTO HSM-1.pdf" },
  { id: "mepdg", title: "AASHTO MEPDG-3", path: "Design Codes and Standards/AASHTO MEPDG-3.pdf" },
  { id: "fhwa", title: "FHWA-HIF-12-026", path: "Design Codes and Standards/FHWA-HIF-12-026.pdf" },
  { id: "hcm1", title: "HCM-Volume 1", path: "Design Codes and Standards/HCM-Volume 1.pdf" },
  { id: "hcm2", title: "HCM-Volume 2", path: "Design Codes and Standards/HCM-Volume 2.pdf" },
  { id: "hcm3", title: "HCM-Volume 3", path: "Design Codes and Standards/HCM-Volume 3.pdf" },
  { id: "hcm4", title: "HCM-Volume 4", path: "Design Codes and Standards/HCM-Volume 4.pdf" },
  { id: "mutcd", title: "MUTCD", path: "Design Codes and Standards/MUTCD.pdf" }
];

let allQuestions = [];
let questions = [];
const examState = loadState();

const els = {
  questionPane: document.getElementById("questionPane"),
  questionHeading: document.getElementById("questionHeading"),
  questionPrompt: document.getElementById("questionPrompt"),
  questionImageWrap: document.getElementById("questionImageWrap"),
  questionImage: document.getElementById("questionImage"),
  loadBanner: document.getElementById("loadBanner"),
  optionsBox: document.getElementById("optionsBox"),
  questionMeta: document.getElementById("questionMeta"),
  feedbackArea: document.getElementById("feedbackArea"),
  answerReveal: document.getElementById("answerReveal"),
  revealBtn: document.getElementById("revealBtn"),
  mainSplit: document.getElementById("mainSplit"),
  splitter: document.getElementById("splitter"),
  questionPosition: document.getElementById("questionPosition"),
  timeRemaining: document.getElementById("timeRemaining"),
  flagCheckbox: document.getElementById("flagCheckbox"),
  fontSizeSelect: document.getElementById("fontSizeSelect"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  clearAnswerBtn: document.getElementById("clearAnswerBtn"),
  reviewScreenBtn: document.getElementById("reviewScreenBtn"),
  submitExamBtn: document.getElementById("submitExamBtn"),
  endExamBtn: document.getElementById("endExamBtn"),
  reviewOverlay: document.getElementById("reviewOverlay"),
  reviewGrid: document.getElementById("reviewGrid"),
  closeReviewBtn: document.getElementById("closeReviewBtn"),
  endReviewBtn: document.getElementById("endReviewBtn"),
  reviewAllBtn: document.getElementById("reviewAllBtn"),
  reviewIncompleteBtn: document.getElementById("reviewIncompleteBtn"),
  reviewFlaggedBtn: document.getElementById("reviewFlaggedBtn"),
  handbookFrame: document.getElementById("handbookFrame"),
  codeFrame: document.getElementById("codeFrame"),
  codeList: document.getElementById("codeList"),
  codeViewerLabel: document.getElementById("codeViewerLabel"),
  pdfLabel: document.getElementById("pdfLabel"),
  refTabs: document.querySelectorAll(".ref-tab"),
  handbookView: document.getElementById("handbookView"),
  codesView: document.getElementById("codesView"),
  searchToggleBtn: document.getElementById("searchToggleBtn"),
  searchStrip: document.getElementById("searchStrip"),
  pdfSearchInput: document.getElementById("pdfSearchInput"),
  pdfSearchBtn: document.getElementById("pdfSearchBtn"),
  pdfSearchClearBtn: document.getElementById("pdfSearchClearBtn"),
  zoomSelect: document.getElementById("zoomSelect"),
  zoomInBtn: document.getElementById("zoomInBtn"),
  zoomOutBtn: document.getElementById("zoomOutBtn"),
  calculatorBtn: document.getElementById("calculatorBtn"),
  calculatorOverlay: document.getElementById("calculatorOverlay"),
  closeCalculatorBtn: document.getElementById("closeCalculatorBtn"),
  calcDisplay: document.getElementById("calcDisplay"),
  resultsOverlay: document.getElementById("resultsOverlay"),
  closeResultsBtn: document.getElementById("closeResultsBtn"),
  resultsScore: document.getElementById("resultsScore"),
  resultsPercent: document.getElementById("resultsPercent"),
  resultsMessage: document.getElementById("resultsMessage"),
  resultsSummary: document.getElementById("resultsSummary"),
  setupOverlay: document.getElementById("setupOverlay"),
  sectionChecklist: document.getElementById("sectionChecklist"),
  selectAllSectionsBtn: document.getElementById("selectAllSectionsBtn"),
  clearSectionsBtn: document.getElementById("clearSectionsBtn"),
  questionCountInput: document.getElementById("questionCountInput"),
  shuffleQuestionsCheckbox: document.getElementById("shuffleQuestionsCheckbox"),
  resetTimerCheckbox: document.getElementById("resetTimerCheckbox"),
  startExamBtn: document.getElementById("startExamBtn"),
  setupMessage: document.getElementById("setupMessage")
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      currentIndex: Number.isInteger(saved.currentIndex) ? saved.currentIndex : 0,
      answers: saved.answers || {},
      flags: saved.flags || {},
      revealed: saved.revealed || {},
      fontSize: saved.fontSize || "normal",
      activeRefTab: saved.activeRefTab || "handbook",
      activeCodeId: saved.activeCodeId || codes[0].id,
      zoom: saved.zoom || "page-fit",
      searchOpen: Boolean(saved.searchOpen),
      searchTerm: saved.searchTerm || "",
      timerStartedAt: saved.timerStartedAt || Date.now(),
      durationSeconds: saved.durationSeconds || 4 * 60 * 60,
      selectedSectionNames: saved.selectedSectionNames || [],
      shuffleQuestions: saved.shuffleQuestions !== false,
      questionCount: saved.questionCount || "",
      activeQuestionIds: saved.activeQuestionIds || []
    };
  } catch {
    return {
      currentIndex: 0,
      answers: {},
      flags: {},
      revealed: {},
      fontSize: "normal",
      activeRefTab: "handbook",
      activeCodeId: codes[0].id,
      zoom: "page-fit",
      searchOpen: false,
      searchTerm: "",
      timerStartedAt: Date.now(),
      durationSeconds: 4 * 60 * 60,
      selectedSectionNames: [],
      shuffleQuestions: true,
      questionCount: "",
      activeQuestionIds: []
    };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(examState));
}

function currentQuestion() {
  return questions[examState.currentIndex];
}

function questionStatus(question) {
  const hasAnswer = Boolean(examState.answers[question.uid]);
  const flagged = Boolean(examState.flags[question.uid]);
  if (!hasAnswer) return { text: "Incomplete", className: "incomplete", flagged };
  return { text: "", className: "", flagged };
}

function normalizeHeader(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[()./_-]/g, "");
}

function parseCsvLine(line) {
  const cells = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

function parseCsv(text) {
  const cleaned = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!cleaned.trim()) return [];

  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const char = cleaned[i];

    if (char === '"') {
      if (inQuotes && cleaned[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
      continue;
    }

    if (char === "\n" && !inQuotes) {
      row.push(cell);
      if (row.some(value => String(value).trim() !== "")) rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell);
  if (row.some(value => String(value).trim() !== "")) rows.push(row);
  if (!rows.length) return [];

  const headers = rows[0].map(header => String(header).trim());
  return rows.slice(1).map(values => {
    const parsed = {};
    headers.forEach((header, index) => {
      parsed[header] = String(values[index] ?? "").trim();
    });
    return parsed;
  });
}

function firstDefined(row, names) {
  const map = Object.keys(row).reduce((acc, key) => {
    acc[normalizeHeader(key)] = row[key];
    return acc;
  }, {});
  for (const name of names) {
    if (map[name] !== undefined && map[name] !== "") return map[name];
  }
  return "";
}

function extractQuestionNumber(label, fallbackIndex) {
  const match = String(label || "").match(/(\d+)/);
  return match ? Number(match[1]) : fallbackIndex + 1;
}

function buildOptions(row) {
  const optionKeys = [
    ["a", "aoption", "optiona"],
    ["b", "boption", "optionb"],
    ["c", "coption", "optionc"],
    ["d", "doption", "optiond"],
    ["e", "eoption", "optione"],
    ["f", "foption", "optionf"]
  ];
  const labels = ["A", "B", "C", "D", "E", "F"];
  const options = [];
  optionKeys.forEach((group, index) => {
    const value = firstDefined(row, group);
    if (value) options.push({ value: labels[index], text: value });
  });
  return options;
}

async function resolveQuestionImage(question) {
  const explicit = question.imagePath ? [question.imagePath, `QPics/${question.imagePath}`] : [];
  const baseNames = [
    `Q${question.id}`,
    `q${question.id}`,
    `Question ${question.id}`,
    `question ${question.id}`,
    String(question.rawQuestionLabel || "").trim()
  ].filter(Boolean);

  const extensions = [".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"];
  const candidates = [];

  explicit.forEach(path => candidates.push(path));
  baseNames.forEach(base => {
    extensions.forEach(ext => candidates.push(`QPics/${base}${ext}`));
  });

  const seen = new Set();
  for (const candidate of candidates) {
    const normalized = candidate.replace(/\\/g, "/").trim();
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    const exists = await imageExists(normalized);
    if (exists) return normalized;
  }
  return "";
}

function imageExists(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = encodeURI(src);
  });
}

async function loadQuestionsFromCsv() {
  const response = await fetch("Questions.csv", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Could not read Questions.csv (${response.status})`);
  }
  const csvText = await response.text();
  const rawRows = parseCsv(csvText);
  const loaded = rawRows.map((row, index) => {
    const rawQuestionLabel = firstDefined(row, ["question", "questionnumber", "qid", "q"]);
    const id = extractQuestionNumber(rawQuestionLabel, index);
    const section = firstDefined(row, ["section"]) || "General";
    const subsection = firstDefined(row, ["subsection", "topic", "category"]) || "";
    const prompt = firstDefined(row, ["detail", "prompt", "questiontext", "description"]);
    const options = buildOptions(row);
    const correctAnswer = firstDefined(row, ["correctanswer", "answer", "correct"]);
    const explanation = firstDefined(row, ["explanation", "rationale", "solution", "notes"]);
    const imagePath = firstDefined(row, ["image", "imagefile", "imagepath", "figure", "pic"]);

    return {
      id,
      uid: `q-${id}-${index}`,
      rawQuestionLabel,
      section,
      subsection,
      prompt,
      options,
      correctAnswer: String(correctAnswer || "").replace(".", "").trim().toUpperCase(),
      explanation,
      imagePath,
      resolvedImagePath: ""
    };
  }).filter(q => q.prompt && q.options.length >= 2);

  loaded.sort((a, b) => a.id - b.id);

  for (const question of loaded) {
    question.resolvedImagePath = await resolveQuestionImage(question);
  }

  allQuestions = loaded;
  if (!allQuestions.length) throw new Error("Questions.csv was read, but no valid questions were found.");
}

function getSections() {
  return [...new Set(allQuestions.map(q => q.section).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function buildSetupChecklist() {
  const sections = getSections();
  if (!examState.selectedSectionNames.length) {
    examState.selectedSectionNames = [...sections];
    saveState();
  }

  els.sectionChecklist.innerHTML = sections.map((section, index) => `
    <label class="section-item">
      <input type="checkbox" class="section-checkbox" value="${escapeHtml(section)}" ${examState.selectedSectionNames.includes(section) ? "checked" : ""}>
      <span>${escapeHtml(section)}</span>
    </label>
  `).join("");

  els.questionCountInput.value = examState.questionCount;
  els.shuffleQuestionsCheckbox.checked = examState.shuffleQuestions;
  els.setupMessage.textContent = "";

  els.sectionChecklist.querySelectorAll(".section-checkbox").forEach(cb => {
    cb.addEventListener("change", () => {
      examState.selectedSectionNames = els.sectionChecklist.querySelectorAll(".section-checkbox:checked")
        .length
        ? Array.from(els.sectionChecklist.querySelectorAll(".section-checkbox:checked")).map(x => x.value)
        : [];
      saveState();
    });
  });
}

function openSetupOverlay() {
  buildSetupChecklist();
  els.setupOverlay.classList.remove("hidden");
}

function closeSetupOverlay() {
  els.setupOverlay.classList.add("hidden");
}

function shuffleArray(input) {
  const array = [...input];
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function startRandomizedExam() {
  const selectedSections = Array.from(els.sectionChecklist.querySelectorAll(".section-checkbox:checked")).map(x => x.value);
  const requestedCountRaw = els.questionCountInput.value.trim();
  const requestedCount = requestedCountRaw ? Number(requestedCountRaw) : "";
  const shuffle = els.shuffleQuestionsCheckbox.checked;
  const resetTimer = els.resetTimerCheckbox.checked;

  if (!selectedSections.length) {
    els.setupMessage.textContent = "Pick at least one section.";
    return;
  }

  let pool = allQuestions.filter(q => selectedSections.includes(q.section));
  if (!pool.length) {
    els.setupMessage.textContent = "No questions were found in the selected section set.";
    return;
  }

  if (shuffle) pool = shuffleArray(pool);

  if (requestedCount !== "" && (!Number.isFinite(requestedCount) || requestedCount < 1)) {
    els.setupMessage.textContent = "Question count must be 1 or more.";
    return;
  }

  if (requestedCount !== "" && requestedCount < pool.length) {
    pool = pool.slice(0, requestedCount);
  }

  questions = pool;
  examState.currentIndex = 0;
  examState.answers = {};
  examState.flags = {};
  examState.revealed = {};
  examState.selectedSectionNames = selectedSections;
  examState.shuffleQuestions = shuffle;
  examState.questionCount = requestedCountRaw;
  examState.activeQuestionIds = questions.map(q => q.uid);
  if (resetTimer) examState.timerStartedAt = Date.now();
  saveState();

  closeSetupOverlay();
  renderQuestion();
  renderReviewGrid();
}

function restoreActiveExam() {
  if (!examState.activeQuestionIds.length) {
    openSetupOverlay();
    return;
  }

  const restored = examState.activeQuestionIds
    .map(uid => allQuestions.find(q => q.uid === uid))
    .filter(Boolean);

  if (!restored.length) {
    openSetupOverlay();
    return;
  }

  questions = restored;
  if (examState.currentIndex > questions.length - 1) examState.currentIndex = 0;
  renderQuestion();
  renderReviewGrid();
}

function renderQuestion() {
  if (!questions.length) {
    els.questionHeading.textContent = "No active exam";
    els.questionPrompt.textContent = "Start a randomized exam from the setup window.";
    els.optionsBox.innerHTML = "";
    els.questionMeta.textContent = "";
    els.answerReveal.classList.add("hidden");
    els.questionImageWrap.classList.add("hidden");
    updateNavButtons();
    return;
  }

  const q = currentQuestion();
  els.questionHeading.textContent = `Question ${q.id}`;
  els.questionPrompt.textContent = q.prompt;
  els.questionPosition.textContent = `${examState.currentIndex + 1} of ${questions.length}`;
  els.flagCheckbox.checked = Boolean(examState.flags[q.uid]);
  els.questionMeta.textContent = [q.section, q.subsection].filter(Boolean).join("  |  ");
  els.feedbackArea.textContent = "";
  els.feedbackArea.classList.remove("error");

  if (q.resolvedImagePath) {
    els.questionImage.src = encodeURI(q.resolvedImagePath);
    els.questionImageWrap.classList.remove("hidden");
    els.questionPane.querySelector(".question-body").classList.add("has-image");
  } else {
    els.questionImage.removeAttribute("src");
    els.questionImageWrap.classList.add("hidden");
    els.questionPane.querySelector(".question-body").classList.remove("has-image");
  }

  renderOptions(q);
  renderReveal(q);
  renderFontSize();
  updateNavButtons();
}

function renderOptions(q) {
  const selected = examState.answers[q.uid] || "";
  els.optionsBox.innerHTML = q.options.map(opt => `
    <div class="option-row">
      <label class="option-label">
        <input type="radio" name="answer" value="${escapeHtml(opt.value)}" ${selected === opt.value ? "checked" : ""}>
        <span class="option-letter">${escapeHtml(opt.value)}.</span>
        <span class="option-text">${escapeHtml(opt.text)}</span>
      </label>
    </div>
  `).join("");

  els.optionsBox.querySelectorAll('input[name="answer"]').forEach(radio => {
    radio.addEventListener("change", () => {
      examState.answers[q.uid] = radio.value;
      saveState();
      renderReviewGrid();
    });
  });
}

function renderReveal(q) {
  if (!examState.revealed[q.uid]) {
    els.answerReveal.classList.add("hidden");
    els.answerReveal.innerHTML = "";
    return;
  }

  const correctText = q.correctAnswer ? `Correct answer: ${escapeHtml(q.correctAnswer)}` : "Correct answer: not provided in CSV";
  const explanationBlock = q.explanation
    ? `<div class="explanation-title">Explanation</div><div>${escapeHtml(q.explanation).replace(/\n/g, "<br>")}</div>`
    : `<div class="explanation-title">Explanation</div><div>No explanation provided in CSV.</div>`;

  els.answerReveal.innerHTML = `<div class="correct-line">${correctText}</div>${explanationBlock}`;
  els.answerReveal.classList.remove("hidden");
}

function renderFontSize() {
  els.questionPane.classList.remove("font-large", "font-xlarge");
  if (examState.fontSize === "large") els.questionPane.classList.add("font-large");
  if (examState.fontSize === "xlarge") els.questionPane.classList.add("font-xlarge");
  els.fontSizeSelect.value = examState.fontSize;
}

function updateNavButtons() {
  const noQuestions = questions.length === 0;
  els.prevBtn.disabled = noQuestions || examState.currentIndex === 0;
  els.nextBtn.disabled = noQuestions || examState.currentIndex === questions.length - 1;
}

function renderReviewGrid(mode = "all") {
  let list = questions;
  if (mode === "incomplete") {
    list = questions.filter(q => !examState.answers[q.uid]);
  } else if (mode === "flagged") {
    list = questions.filter(q => examState.flags[q.uid]);
  }

  els.reviewGrid.innerHTML = list.map(q => {
    const status = questionStatus(q);
    return `
      <div class="review-item" data-question-uid="${q.uid}">
        <div class="left">
          <span class="flag-marker">${status.flagged ? "⚑" : ""}</span>
          <span>Question ${q.id}</span>
        </div>
        <div class="review-status ${status.className}">${status.text}</div>
      </div>
    `;
  }).join("");

  els.reviewGrid.querySelectorAll(".review-item").forEach(item => {
    item.addEventListener("click", () => {
      const uid = item.dataset.questionUid;
      const idx = questions.findIndex(q => q.uid === uid);
      if (idx >= 0) {
        examState.currentIndex = idx;
        saveState();
        renderQuestion();
        closeReview();
      }
    });
  });
}

function openReview() {
  renderReviewGrid("all");
  els.reviewOverlay.classList.remove("hidden");
}

function closeReview() {
  els.reviewOverlay.classList.add("hidden");
}

function openResults(score) {
  const percent = score.total ? Math.round((score.correct / score.total) * 100) : 0;
  const message = percent < 70
    ? 'You got this! Try once more. "Success is the sum of small efforts, repeated day in and day out."'
    : "Great job!";
  els.resultsScore.textContent = `${score.correct} / ${score.total}`;
  els.resultsPercent.textContent = `${percent}%`;
  els.resultsMessage.textContent = message;
  els.resultsSummary.innerHTML = `
    <div><strong>Correct:</strong> ${score.correct}</div>
    <div><strong>Incorrect:</strong> ${score.incorrect}</div>
    <div><strong>Unanswered:</strong> ${score.unanswered}</div>
  `;
  els.resultsOverlay.classList.remove("hidden");
}

function closeResults() {
  els.resultsOverlay.classList.add("hidden");
}

function calculateScore() {
  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;

  questions.forEach(question => {
    const selected = String(examState.answers[question.uid] || "").trim().toUpperCase();
    const expected = String(question.correctAnswer || "").trim().toUpperCase();

    if (!selected) {
      unanswered += 1;
      return;
    }

    if (selected === expected && expected) {
      correct += 1;
    } else {
      incorrect += 1;
    }
  });

  return {
    total: questions.length,
    correct,
    incorrect,
    unanswered
  };
}

function submitExam() {
  if (!questions.length) return;

  const score = calculateScore();
  if (score.unanswered > 0) {
    els.feedbackArea.textContent = `Answer all questions before submitting. ${score.unanswered} remaining.`;
    els.feedbackArea.classList.add("error");
    return;
  }

  closeReview();
  openResults(score);
}

function renderReferenceTab() {
  const showHandbook = examState.activeRefTab === "handbook";
  els.handbookView.classList.toggle("active", showHandbook);
  els.codesView.classList.toggle("active", !showHandbook);
  els.refTabs.forEach(btn => btn.classList.toggle("active", btn.dataset.tab === examState.activeRefTab));
}

function buildPdfUrl(path, zoom = "page-fit", search = "") {
  const encodedPath = encodeURI(path);
  let url = `${encodedPath}#toolbar=0&navpanes=0`;
  if (zoom === "page-fit") {
    url += "&view=FitH";
  } else {
    url += `&zoom=${encodeURIComponent(zoom)}`;
  }
  if (search) url += `&search=${encodeURIComponent(search)}`;
  return url;
}

function renderHandbook() {
  els.pdfLabel.textContent = "Reference Handbook";
  els.pdfSearchInput.value = examState.searchTerm || "";
  els.handbookFrame.src = buildPdfUrl(handbookPath, examState.zoom, examState.searchTerm || "");
  els.searchStrip.classList.toggle("hidden", !examState.searchOpen);
}

function renderCodes() {
  els.codeList.innerHTML = codes.map(code => `
    <button class="code-item ${code.id === examState.activeCodeId ? "active" : ""}" data-code-id="${code.id}">
      ${escapeHtml(code.title)}
    </button>
  `).join("");

  const activeCode = codes.find(c => c.id === examState.activeCodeId) || codes[0];
  if (activeCode) {
    els.codeViewerLabel.textContent = activeCode.title;
    els.codeFrame.src = buildPdfUrl(activeCode.path, 1);
  }

  els.codeList.querySelectorAll(".code-item").forEach(btn => {
    btn.addEventListener("click", () => {
      examState.activeCodeId = btn.dataset.codeId;
      saveState();
      renderCodes();
    });
  });
}

function tickTimer() {
  const elapsed = Math.floor((Date.now() - examState.timerStartedAt) / 1000);
  const remaining = Math.max(0, examState.durationSeconds - elapsed);
  const hh = String(Math.floor(remaining / 3600)).padStart(2, "0");
  const mm = String(Math.floor((remaining % 3600) / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  els.timeRemaining.textContent = `Time Remaining ${hh}:${mm}:${ss}`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function bindEvents() {
  els.prevBtn.addEventListener("click", () => {
    if (examState.currentIndex > 0) {
      examState.currentIndex -= 1;
      saveState();
      renderQuestion();
    }
  });

  els.nextBtn.addEventListener("click", () => {
    if (examState.currentIndex < questions.length - 1) {
      examState.currentIndex += 1;
      saveState();
      renderQuestion();
    }
  });

  els.flagCheckbox.addEventListener("change", () => {
    const q = currentQuestion();
    if (!q) return;
    examState.flags[q.uid] = els.flagCheckbox.checked;
    saveState();
    renderReviewGrid();
  });

  els.fontSizeSelect.addEventListener("change", () => {
    examState.fontSize = els.fontSizeSelect.value;
    saveState();
    renderFontSize();
  });

  els.clearAnswerBtn.addEventListener("click", () => {
    const q = currentQuestion();
    if (!q) return;
    delete examState.answers[q.uid];
    saveState();
    renderQuestion();
    renderReviewGrid();
  });

  els.revealBtn.addEventListener("click", () => {
    const q = currentQuestion();
    if (!q) return;
    examState.revealed[q.uid] = !examState.revealed[q.uid];
    saveState();
    renderReveal(q);
  });

  els.reviewScreenBtn.addEventListener("click", openReview);
  els.submitExamBtn.addEventListener("click", submitExam);
  els.closeReviewBtn.addEventListener("click", closeReview);
  els.endReviewBtn.addEventListener("click", closeReview);
  els.reviewAllBtn.addEventListener("click", () => renderReviewGrid("all"));
  els.reviewIncompleteBtn.addEventListener("click", () => renderReviewGrid("incomplete"));
  els.reviewFlaggedBtn.addEventListener("click", () => renderReviewGrid("flagged"));

  els.endExamBtn.addEventListener("click", openSetupOverlay);

  els.refTabs.forEach(btn => {
    btn.addEventListener("click", () => {
      examState.activeRefTab = btn.dataset.tab;
      saveState();
      renderReferenceTab();
    });
  });

  els.searchToggleBtn.addEventListener("click", () => {
    examState.searchOpen = !examState.searchOpen;
    saveState();
    renderHandbook();
  });

  els.pdfSearchBtn.addEventListener("click", () => {
    examState.searchTerm = els.pdfSearchInput.value.trim();
    saveState();
    renderHandbook();
  });

  els.pdfSearchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      examState.searchTerm = els.pdfSearchInput.value.trim();
      saveState();
      renderHandbook();
    }
  });

  els.pdfSearchClearBtn.addEventListener("click", () => {
    examState.searchTerm = "";
    saveState();
    renderHandbook();
  });

  els.zoomSelect.addEventListener("change", () => {
    examState.zoom = els.zoomSelect.value;
    saveState();
    renderHandbook();
  });

  els.zoomInBtn.addEventListener("click", () => {
    const zooms = ["page-fit", "0.9", "1", "1.1", "1.25", "1.5"];
    const index = zooms.indexOf(examState.zoom);
    examState.zoom = zooms[Math.min(index + 1, zooms.length - 1)] || "1";
    els.zoomSelect.value = examState.zoom;
    saveState();
    renderHandbook();
  });

  els.zoomOutBtn.addEventListener("click", () => {
    const zooms = ["page-fit", "0.9", "1", "1.1", "1.25", "1.5"];
    const index = zooms.indexOf(examState.zoom);
    examState.zoom = zooms[Math.max(index - 1, 0)] || "page-fit";
    els.zoomSelect.value = examState.zoom;
    saveState();
    renderHandbook();
  });

  els.calculatorBtn.addEventListener("click", () => els.calculatorOverlay.classList.remove("hidden"));
  els.closeCalculatorBtn.addEventListener("click", () => els.calculatorOverlay.classList.add("hidden"));
  els.closeResultsBtn.addEventListener("click", closeResults);
  els.calculatorOverlay.addEventListener("click", event => {
    if (event.target === els.calculatorOverlay) els.calculatorOverlay.classList.add("hidden");
  });
  els.resultsOverlay.addEventListener("click", event => {
    if (event.target === els.resultsOverlay) closeResults();
  });

  document.querySelectorAll("[data-calc]").forEach(btn => {
    btn.addEventListener("click", () => {
      const token = btn.dataset.calc;
      if (token === "C") {
        els.calcDisplay.value = "0";
        return;
      }
      if (token === "=") {
        try {
          const sanitized = els.calcDisplay.value.replace(/÷/g, "/").replace(/×/g, "*").replace(/−/g, "-");
          const result = Function(`"use strict"; return (${sanitized});`)();
          els.calcDisplay.value = String(result);
        } catch {
          els.calcDisplay.value = "Error";
        }
        return;
      }
      if (els.calcDisplay.value === "0" || els.calcDisplay.value === "Error") {
        els.calcDisplay.value = token;
      } else {
        els.calcDisplay.value += token;
      }
    });
  });

  els.selectAllSectionsBtn.addEventListener("click", () => {
    els.sectionChecklist.querySelectorAll(".section-checkbox").forEach(cb => cb.checked = true);
    examState.selectedSectionNames = Array.from(els.sectionChecklist.querySelectorAll(".section-checkbox")).map(x => x.value);
    saveState();
  });

  els.clearSectionsBtn.addEventListener("click", () => {
    els.sectionChecklist.querySelectorAll(".section-checkbox").forEach(cb => cb.checked = false);
    examState.selectedSectionNames = [];
    saveState();
  });

  els.startExamBtn.addEventListener("click", startRandomizedExam);
}

function bindSplitter() {
  let dragging = false;

  els.splitter.addEventListener("mousedown", () => {
    dragging = true;
    els.splitter.classList.add("dragging");
    document.body.style.userSelect = "none";
  });

  function onMove(event) {
    if (!dragging) return;
    const rect = els.mainSplit.getBoundingClientRect();
    const minLeft = 420;
    const minRight = 420;
    let leftWidth = event.clientX - rect.left;
    leftWidth = Math.max(minLeft, Math.min(leftWidth, rect.width - minRight - 6));
    els.mainSplit.style.gridTemplateColumns = `${leftWidth}px 6px minmax(${minRight}px, 1fr)`;
  }

  function stop() {
    dragging = false;
    els.splitter.classList.remove("dragging");
    document.body.style.userSelect = "";
  }

  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", stop);
}

function setLoadMessage(message, isError = false) {
  els.loadBanner.textContent = message;
  els.loadBanner.classList.remove("hidden");
  els.feedbackArea.textContent = isError ? message : "";
  els.feedbackArea.classList.toggle("error", isError);
}

async function init() {
  bindEvents();
  bindSplitter();
  renderReferenceTab();
  renderHandbook();
  renderCodes();
  tickTimer();
  setInterval(tickTimer, 1000);

  try {
    setLoadMessage("Reading Questions.csv...");
    await loadQuestionsFromCsv();
    els.loadBanner.classList.add("hidden");
    buildSetupChecklist();
    restoreActiveExam();
  } catch (error) {
    console.error(error);
    els.questionHeading.textContent = "Could not load Questions.csv";
    els.questionPrompt.textContent = "The app could not read your CSV file. Make sure Questions.csv is in the same folder as index.html, and open the app through a local server.";
    els.optionsBox.innerHTML = "";
    els.questionMeta.textContent = "";
    setLoadMessage(`Load error: ${error.message}`, true);
    updateNavButtons();
  }
}

init();
