let currentIndex = 0;
let answers = {};
let isTransitioning = false;
let questionRefs = null;

// Render the welcome screen inside #app.
function renderWelcome() {
  questionRefs = null;
  isTransitioning = false;

  const app = document.getElementById("app");
  app.textContent = "";

  const section = document.createElement("section");
  section.className = "screen screen-welcome quiz-card";

  const heading = document.createElement("h1");
  heading.className = "screen-title";
  heading.textContent = "Добредојдовте во Pura Perla советникот";

  const intro = document.createElement("p");
  intro.className = "screen-text";
  intro.textContent = "Одговорете на неколку кратки прашања и откријте ја идеалната природна рутина за вашата кожа.";

  const startButton = document.createElement("button");
  startButton.type = "button";
  startButton.className = "btn btn-primary";
  startButton.textContent = "Започни";
  startButton.addEventListener("click", () => {
    currentIndex = 0;
    answers = {};
    renderQuestion();
  });

  section.append(heading, intro, startButton);
  app.append(section);
}

// Pick a short encouraging Macedonian message based on question progress.
function getEncouragement(questionNumber, total) {
  const messages = {
    first: "Да почнеме!",
    quarter: "Одлично почнувте!",
    half: "Одите одлично!",
    threeQuarters: "Над половина сте!",
    almost: "Скоро стигнавте!",
    last: "Уште само ова!"
  };

  if (questionNumber === 1) {
    return messages.first;
  }
  if (questionNumber === total) {
    return messages.last;
  }

  const ratio = questionNumber / total;
  if (ratio <= 0.25) {
    return messages.quarter;
  }
  if (ratio <= 0.5) {
    return messages.half;
  }
  if (ratio <= 0.75) {
    return messages.threeQuarters;
  }
  return messages.almost;
}

// Build the persistent question screen shell once and store element references.
function createQuestionShell() {
  const app = document.getElementById("app");
  app.textContent = "";

  const section = document.createElement("section");
  section.className = "screen screen-question quiz-card";

  const progress = document.createElement("div");
  progress.className = "progress";

  const progressHeader = document.createElement("div");
  progressHeader.className = "progress-header";

  const progressText = document.createElement("p");
  progressText.className = "progress-text";

  const progressMessage = document.createElement("p");
  progressMessage.className = "progress-message";

  progressHeader.append(progressText, progressMessage);

  const progressBar = document.createElement("div");
  progressBar.className = "progress-bar";

  const progressFill = document.createElement("div");
  progressFill.className = "progress-fill";
  progressFill.style.width = "0%";

  progressBar.append(progressFill);
  progress.append(progressHeader, progressBar);

  const questionBody = document.createElement("div");
  questionBody.className = "question-body";

  section.append(progress, questionBody);
  app.append(section);

  questionRefs = {
    section,
    progressText,
    progressMessage,
    progressFill,
    questionBody
  };
}

// Update the progress counter, encouraging text, and bar width.
function updateProgressArea(animateText) {
  const { progressText, progressMessage, progressFill } = questionRefs;
  const newCounter = `Прашање ${currentIndex + 1} од ${QUESTIONS.length}`;
  const newMessage = getEncouragement(currentIndex + 1, QUESTIONS.length);

  progressFill.style.width = `${((currentIndex + 1) / QUESTIONS.length) * 100}%`;

  if (!animateText) {
    progressText.textContent = newCounter;
    progressMessage.textContent = newMessage;
    return;
  }

  function swapText(el, nextText) {
    el.classList.remove("is-text-entering");
    el.classList.add("is-text-leaving");
    setTimeout(() => {
      el.textContent = nextText;
      el.classList.remove("is-text-leaving");
      void el.offsetWidth;
      el.classList.add("is-text-entering");
    }, 200);
  }

  swapText(progressText, newCounter);
  setTimeout(() => {
    swapText(progressMessage, newMessage);
  }, 100);
}

// Fade out the current question body, swap to nextIndex, and fade in.
function goToQuestion(nextIndex) {
  if (isTransitioning) {
    return;
  }
  isTransitioning = true;

  const { questionBody } = questionRefs;
  questionBody.classList.remove("is-entering");
  questionBody.classList.add("is-leaving");

  let done = false;
  function finishSwap() {
    if (done) {
      return;
    }
    done = true;
    questionBody.classList.remove("is-leaving");
    currentIndex = nextIndex;
    updateProgressArea(true);
    renderQuestionBody(true);
    isTransitioning = false;
  }

  questionBody.addEventListener("animationend", finishSwap, { once: true });
  setTimeout(finishSwap, 300);
}

// Fade out the question screen, then show the result screen.
function goToResult(finalAnswers) {
  if (isTransitioning) {
    return;
  }
  isTransitioning = true;

  const { section } = questionRefs;
  section.classList.add("is-leaving");

  let done = false;
  function finishResult() {
    if (done) {
      return;
    }
    done = true;
    questionRefs = null;
    isTransitioning = false;
    renderResult(finalAnswers);
  }

  section.addEventListener("animationend", finishResult, { once: true });
  setTimeout(finishResult, 300);
}

// Render only the current question's group, text, options, and nav buttons.
function renderQuestionBody(animateEnter) {
  const { questionBody } = questionRefs;
  const question = QUESTIONS[currentIndex];

  const group = document.createElement("p");
  group.className = "question-group";
  group.textContent = question.group;

  const title = document.createElement("h2");
  title.className = "question-text";
  title.tabIndex = -1;
  title.textContent = question.text;

  const optionsBox = document.createElement("div");
  optionsBox.className = "options";

  const message = document.createElement("p");
  message.className = "message";

  question.options.forEach((option) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    btn.textContent = option.label;

    const saved = answers[question.id];
    const isSelected = question.multiple
      ? Array.isArray(saved) && saved.includes(option.value)
      : saved === option.value;

    if (isSelected) {
      btn.classList.add("selected");
    }

    btn.addEventListener("click", () => {
      if (isTransitioning) {
        return;
      }
      message.textContent = "";

      if (question.multiple) {
        const list = Array.isArray(answers[question.id]) ? answers[question.id] : [];
        if (list.includes(option.value)) {
          answers[question.id] = list.filter((v) => v !== option.value);
        } else {
          answers[question.id] = [...list, option.value];
        }
        btn.classList.toggle("selected");
        return;
      }

      answers[question.id] = option.value;

      if (question.id === "skinType" && option.value === "normal") {
        goToResult(answers);
        return;
      }

      if (currentIndex < QUESTIONS.length - 1) {
        goToQuestion(currentIndex + 1);
      } else {
        goToResult(answers);
      }
    });

    optionsBox.append(btn);
  });

  const navButtons = document.createElement("div");
  navButtons.className = "nav-buttons";

  const backButton = document.createElement("button");
  backButton.type = "button";
  backButton.className = "btn btn-secondary";
  backButton.textContent = "Назад";
  backButton.addEventListener("click", () => {
    if (isTransitioning) {
      return;
    }
    if (currentIndex > 0) {
      goToQuestion(currentIndex - 1);
    } else {
      questionRefs = null;
      renderWelcome();
    }
  });
  navButtons.append(backButton);

  if (question.multiple) {
    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "btn btn-primary";
    nextButton.textContent = "Продолжи";
    nextButton.addEventListener("click", () => {
      if (isTransitioning) {
        return;
      }
      const picked = answers[question.id];
      if (!Array.isArray(picked) || picked.length === 0) {
        message.textContent = "Ве молиме изберете барем една опција.";
        return;
      }
      if (currentIndex < QUESTIONS.length - 1) {
        goToQuestion(currentIndex + 1);
      } else {
        goToResult(answers);
      }
    });
    navButtons.append(nextButton);
  }

  questionBody.replaceChildren(group, title, optionsBox, message, navButtons);

  if (animateEnter) {
    questionBody.classList.remove("is-entering");
    void questionBody.offsetWidth;
    questionBody.classList.add("is-entering");
    title.focus();
  }
}

// Show the question screen, building the persistent shell on first appearance.
function renderQuestion() {
  if (!questionRefs) {
    createQuestionShell();
    updateProgressArea(false);
    renderQuestionBody(false);
    return;
  }
  updateProgressArea(true);
  renderQuestionBody(true);
}

// Turn customer answers into true/false flags matching FLAGS in rules.js.
function getFlags(answers) {
  const problems = answers.problems || [];

  return {
    oily: answers.skinType === "oily",
    dry: answers.skinType === "dry",
    tight: answers.afterWash === "tight" || answers.afterWash === "partly-tight",
    sensitive: answers.sensitivity === "often" || answers.sensitivity === "very",
    pores: problems.includes("pores"),
    peeling: problems.includes("dry-peeling"),
    spots: problems.includes("pigment-spots") || problems.includes("acne-marks"),
    blackheads: Boolean(answers.blackheads) && answers.blackheads !== "no",
    acneRed: answers.acne === "red",
    acneWhiteOrNone: answers.acne === "white" || answers.acne === "none",
    anyAcne: problems.includes("acne") || (Boolean(answers.acne) && answers.acne !== "none"),
    under14: answers.age === "under-14",
    over20: Boolean(answers.age) && answers.age !== "under-14" && answers.age !== "14-20",
    shortRoutine: answers.routineTime === "2-3-min",
    longRoutine: answers.routineTime === "10-min"
  };
}

// Match customer answers to a routine set and return { id, products, missing }.
function getRoutine(answers) {
  let chosen = BASIC_ROUTINE;

  if (answers.skinType !== "normal") {
    const flags = getFlags(answers);
    const match = ROUTINE_SETS.find((set) => {
      const hasAllNeeds = set.needs.every((flag) => flags[flag]);
      const hasNoForbidden = !set.mustNot.some((flag) => flags[flag]);
      return hasAllNeeds && hasNoForbidden;
    });

    if (match) {
      chosen = match;
    }
  }

  const products = chosen.products.map((id) =>
    PRODUCTS.find((product) => product.id === id)
  );

  return {
    id: chosen.id,
    products: products,
    missing: chosen.missing || []
  };
}

// Create one flip-card with a logo back and product-card front.
function createProductCard(product, index, totalCount) {
  const flipCard = document.createElement("div");
  flipCard.className = "flip-card";

  const flipInner = document.createElement("div");
  flipInner.className = "flip-inner";
  const stepDelay = Math.min(0.18, 1.2 / Math.max(totalCount, 1));
  flipInner.style.transitionDelay = `${index * stepDelay}s`;

  const flipBack = document.createElement("div");
  flipBack.className = "flip-back";
  flipBack.setAttribute("aria-hidden", "true");

  const backLogoLight = document.createElement("img");
  backLogoLight.className = "flip-back-logo logo-img-light";
  backLogoLight.src = "logo.png";
  backLogoLight.alt = "";
  backLogoLight.setAttribute("aria-hidden", "true");

  const backLogoDark = document.createElement("img");
  backLogoDark.className = "flip-back-logo logo-img-dark";
  backLogoDark.src = "logo-light.png";
  backLogoDark.alt = "";
  backLogoDark.setAttribute("aria-hidden", "true");

  [backLogoLight, backLogoDark].forEach((logoEl) => {
    logoEl.addEventListener("error", () => {
      if (flipBack.querySelector(".flip-back-fallback")) {
        return;
      }
      const fallback = document.createElement("span");
      fallback.className = "flip-back-fallback";
      fallback.textContent = "Pura Perla";
      flipBack.replaceChildren(fallback);
    });
  });

  flipBack.append(backLogoLight, backLogoDark);

  const card = document.createElement("article");
  card.className = "product-card";
  card.inert = true;

  let productImg = null;
  if (product.image) {
    productImg = document.createElement("img");
    productImg.className = "product-image";
    productImg.src = product.image;
    productImg.alt = product.name;
    productImg.loading = "eager";
    productImg.width = 400;
    productImg.height = 300;
    productImg.addEventListener("error", () => {
      const placeholder = document.createElement("div");
      placeholder.className = "image-placeholder";
      placeholder.textContent = product.name ? product.name.charAt(0) : "";
      productImg.replaceWith(placeholder);
    });
    card.append(productImg);
  }

  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.name;
  name.title = product.name;

  const collection = document.createElement("p");
  collection.className = "product-collection";
  collection.textContent = product.collection;

  card.append(name, collection);

  if (product.inStock === false) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = "Нема на залиха";
    card.append(badge);
  }

  const link = document.createElement("a");
  link.className = "btn btn-secondary";
  link.href = product.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Купи на puraperla.mk";
  card.append(link);

  flipInner.append(flipBack, card);
  flipCard.append(flipInner);

  flipInner.addEventListener("transitionend", () => {
    card.inert = false;
  }, { once: true });

  return { flipCard, card, productImg };
}

// Render the optional Netlify Forms promo sign-up inside a container.
function renderPromoForm(container) {
  const promoBox = document.createElement("section");
  promoBox.className = "promo-box";

  const promoTitle = document.createElement("h3");
  promoTitle.className = "promo-title";
  promoTitle.textContent = "Сакате да добивате известувања за промоции?";

  const optionalNote = document.createElement("p");
  optionalNote.className = "promo-note";
  optionalNote.textContent = "Опционално.";

  const form = document.createElement("form");
  form.className = "promo-form";
  form.noValidate = true;

  const emailLabel = document.createElement("label");
  emailLabel.className = "promo-label";
  emailLabel.htmlFor = "promo-email";
  emailLabel.textContent = "Е-пошта";

  const emailInput = document.createElement("input");
  emailInput.id = "promo-email";
  emailInput.className = "promo-input";
  emailInput.type = "email";
  emailInput.name = "email";
  emailInput.autocomplete = "email";
  emailInput.placeholder = "вашата@е-пошта.com";

  const consentLabel = document.createElement("label");
  consentLabel.className = "promo-consent";

  const consentBox = document.createElement("input");
  consentBox.type = "checkbox";
  consentBox.name = "consent";

  const consentText = document.createElement("span");
  consentText.textContent = "Се согласувам Pura Perla да ја користи мојата е-пошта само за известувања за промоции. Можам да се одјавам во секое време.";

  consentLabel.append(consentBox, consentText);

  const formMessage = document.createElement("div");
  formMessage.className = "form-error";
  formMessage.setAttribute("role", "alert");

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.className = "btn btn-secondary";
  submitBtn.textContent = "Претплати се";

  const privacyNote = document.createElement("p");
  privacyNote.className = "promo-note";
  privacyNote.textContent = "Вашите одговори од прашалникот не се испраќаат.";

  let isSent = false;

  function showFormError(text) {
    formMessage.textContent = "";
    const icon = document.createElement("span");
    icon.className = "form-error-icon";
    icon.textContent = "!";
    const msgText = document.createElement("span");
    msgText.textContent = text;
    formMessage.append(icon, msgText);
  }

  emailInput.addEventListener("input", () => {
    emailInput.removeAttribute("aria-invalid");
    emailInput.classList.remove("input-error");
    formMessage.textContent = "";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSent) {
      return;
    }

    formMessage.textContent = "";
    emailInput.removeAttribute("aria-invalid");
    emailInput.classList.remove("input-error");

    const emailValue = emailInput.value.trim();
    if (!emailValue || !emailInput.checkValidity()) {
      emailInput.setAttribute("aria-invalid", "true");
      emailInput.classList.add("input-error");
      showFormError("Внесете валидна е-пошта.");
      return;
    }

    if (!consentBox.checked) {
      showFormError("Ве молиме штиклирајте ја согласноста.");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Се испраќа…";

    try {
      const body = new URLSearchParams({
        "form-name": "promo",
        "bot-field": "", // spam trap: real visitors leave it empty
        email: emailValue
      }).toString();

      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body
      });

      if (!response.ok) {
        throw new Error("Submit failed");
      }

      isSent = true;
      emailInput.readOnly = true;
      emailInput.classList.add("input-locked");
      consentBox.disabled = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "Претплатено ✓";

      const thanks = document.createElement("p");
      thanks.className = "promo-success";
      thanks.setAttribute("role", "status");
      thanks.textContent = "Ви благодариме! Успешно се претплативте.";
      form.append(thanks);
    } catch (error) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Претплати се";
      showFormError("Не успеавме да ја зачуваме е-поштата. Обидете се повторно.");
    }
  });

  form.append(emailLabel, emailInput, consentLabel, formMessage, submitBtn, privacyNote);
  promoBox.append(promoTitle, optionalNote, form);
  container.append(promoBox);
}

// Render the recommended routine cards, disclaimer, and restart button.
function renderResult(finalAnswers) {
  console.log('answers:', JSON.stringify(finalAnswers), 'flags:', getFlags(finalAnswers), 'routine id:', getRoutine(finalAnswers).id); // TEMPORARY
  const routine = getRoutine(finalAnswers);

  const app = document.getElementById("app");
  app.textContent = "";

  const section = document.createElement("section");
  section.className = "screen screen-result";

  const heading = document.createElement("h2");
  heading.className = "screen-title";
  heading.textContent = "Вашата препорачана рутина";

  const intro = document.createElement("p");
  intro.className = "screen-text";
  intro.textContent = "Според вашите одговори, овие производи се предлог за вашата дневна нега:";

  const productList = document.createElement("div");
  productList.className = "product-list";

  const validProducts = routine.products.filter(Boolean);
  const cardRefs = [];

  validProducts.forEach((product, index) => {
    const ref = createProductCard(product, index, validProducts.length);
    cardRefs.push(ref);
    productList.append(ref.flipCard);
  });

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    cardRefs.forEach((ref) => {
      ref.flipCard.classList.add("is-flipped");
      ref.card.inert = false;
    });
  } else {
    const imagePromises = cardRefs
      .map((ref) => ref.productImg)
      .filter((img) => img && !img.complete)
      .map((img) => new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      }));

    const timeoutPromise = new Promise((resolve) => setTimeout(resolve, 1500));

    Promise.race([Promise.all(imagePromises), timeoutPromise]).then(() => {
      setTimeout(() => {
        window.requestAnimationFrame(() => {
          cardRefs.forEach((ref, index) => {
            ref.flipCard.classList.add("is-flipped");
            setTimeout(() => {
              ref.card.inert = false;
            }, 950 + index * 180);
          });
        });
      }, 400);
    });
  }

  section.append(heading, intro, productList);

  if (finalAnswers.age === "under-14") {
    const infoNote = document.createElement("div");
    infoNote.className = "info-note";

    const infoText = document.createElement("p");
    infoText.textContent = "Во колекцијата Мајка + Бебе ќе најдете производи за најмалите.";

    const infoLink = document.createElement("a");
    infoLink.className = "btn btn-secondary";
    infoLink.href = "https://puraperla.mk/index.php?route=product/category&path=4";
    infoLink.target = "_blank";
    infoLink.rel = "noopener";
    infoLink.textContent = "Види ја колекцијата";

    infoNote.append(infoText, infoLink);
    section.append(infoNote);
  }

  if (routine.missing.length > 0) {
    const missingNote = document.createElement("p");
    missingNote.className = "missing-note";
    missingNote.textContent = `Овој производ сè уште не е достапен во продавницата: ${routine.missing.join(", ")}`;
    section.append(missingNote);
  }

  const disclaimer = document.createElement("p");
  disclaimer.className = "disclaimer";
  disclaimer.textContent = "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.";

  const restartButton = document.createElement("button");
  restartButton.type = "button";
  restartButton.className = "btn btn-primary";
  restartButton.textContent = "Почни одново";
  restartButton.addEventListener("click", () => {
    answers = {};
    currentIndex = 0;
    renderWelcome();
  });

  section.append(disclaimer);
  renderPromoForm(section);
  section.append(restartButton);
  app.append(section);
}

// Show "Pura Perla" text if logo.png or logo-light.png fails to load.
function setupLogoFallback() {
  const logoImgs = document.querySelectorAll(".logo-img");
  logoImgs.forEach((logoImg) => {
    logoImg.addEventListener("error", () => {
      const fallback = document.createElement("span");
      fallback.className = "logo";
      fallback.textContent = "Pura Perla";
      logoImg.replaceWith(fallback);
    });
  });
}

// Create an inline SVG moon or sun icon using createElementNS.
function createThemeIcon(isDark) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "20");
  svg.setAttribute("height", "20");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  if (isDark) {
    const circle = document.createElementNS(ns, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "4");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41");
    svg.append(circle, path);
  } else {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z");
    svg.append(path);
  }

  return svg;
}

// Add the header theme toggle button and sync with prefers-color-scheme.
function setupThemeToggle() {
  const header = document.querySelector(".site-header");
  if (!header) {
    return;
  }

  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = prefersDark ? "dark" : "light";
  document.documentElement.dataset.theme = initialTheme;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "theme-toggle";
  btn.setAttribute("aria-label", "Промени тема");

  function updateButton(theme) {
    const isDark = theme === "dark";
    btn.setAttribute("aria-pressed", String(isDark));
    btn.replaceChildren(createThemeIcon(isDark));
  }

  updateButton(initialTheme);

  btn.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    updateButton(nextTheme);
  });

  header.append(btn);
}

// Add .is-scrolled to .site-header when scrolled past 8px, throttled with rAF.
function setupHeaderScroll() {
  const header = document.querySelector(".site-header");
  if (!header) {
    return;
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) {
      return;
    }
    ticking = true;
    window.requestAnimationFrame(() => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    });
  }, { passive: true });
}

setupThemeToggle();
setupHeaderScroll();
setupLogoFallback();
renderWelcome();
