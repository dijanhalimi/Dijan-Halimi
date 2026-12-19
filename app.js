let currentIndex = 0;
let answers = {};

// Render the welcome screen inside #app.
function renderWelcome() {
  const app = document.getElementById("app");
  app.textContent = "";

  const section = document.createElement("section");
  section.className = "screen screen-welcome";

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

// Render the current question from QUESTIONS inside #app.
function renderQuestion() {
  const app = document.getElementById("app");
  app.textContent = "";

  const question = QUESTIONS[currentIndex];

  const section = document.createElement("section");
  section.className = "screen screen-question";

  const progress = document.createElement("div");
  progress.className = "progress";

  const progressText = document.createElement("p");
  progressText.className = "progress-text";
  progressText.textContent = `Прашање ${currentIndex + 1} од ${QUESTIONS.length}`;

  const progressBar = document.createElement("div");
  progressBar.className = "progress-bar";

  const progressFill = document.createElement("div");
  progressFill.className = "progress-fill";
  progressFill.style.width = `${((currentIndex + 1) / QUESTIONS.length) * 100}%`;

  progressBar.append(progressFill);
  progress.append(progressText, progressBar);

  const group = document.createElement("p");
  group.className = "question-group";
  group.textContent = question.group;

  const title = document.createElement("h2");
  title.className = "question-text";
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
        renderResult(answers);
        return;
      }

      if (currentIndex < QUESTIONS.length - 1) {
        currentIndex++;
        renderQuestion();
      } else {
        renderResult(answers);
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
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    } else {
      // Show "Pura Perla" text if logo.png fails to load.
function setupLogoFallback() {
  const logoImg = document.querySelector(".logo-img");
  if (!logoImg) {
    return;
  }
  logoImg.addEventListener("error", () => {
    const fallback = document.createElement("span");
    fallback.className = "logo";
    fallback.textContent = "Pura Perla";
    logoImg.replaceWith(fallback);
  });
}

setupLogoFallback();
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
      const picked = answers[question.id];
      if (!Array.isArray(picked) || picked.length === 0) {
        message.textContent = "Ве молиме изберете барем една опција.";
        return;
      }
      if (currentIndex < QUESTIONS.length - 1) {
        currentIndex++;
        renderQuestion();
      } else {
        renderResult(answers);
      }
    });
    navButtons.append(nextButton);
  }

  section.append(progress, group, title, optionsBox, message, navButtons);
  app.append(section);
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

// Create one product card element with image, name, collection, badge, and link.
function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  if (product.image) {
    const img = document.createElement("img");
    img.className = "product-image";
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";
    img.width = 400;
    img.height = 300;
    img.addEventListener("error", () => {
      const placeholder = document.createElement("div");
      placeholder.className = "image-placeholder";
      placeholder.textContent = product.name ? product.name.charAt(0) : "";
      img.replaceWith(placeholder);
    });
    card.append(img);
  }

  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.name;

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

  return card;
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

  routine.products.forEach((product, index) => {
    if (!product) {
      return;
    }
    const card = createProductCard(product);
    card.style.animationDelay = `${index * 0.08}s`;
    productList.append(card);
  });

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

// Show "Pura Perla" text if logo.png fails to load.
function setupLogoFallback() {
  const logoImg = document.querySelector(".logo-img");
  if (!logoImg) {
    return;
  }
  logoImg.addEventListener("error", () => {
    const fallback = document.createElement("span");
    fallback.className = "logo";
    fallback.textContent = "Pura Perla";
    logoImg.replaceWith(fallback);
  });
}

setupLogoFallback();
renderWelcome();
