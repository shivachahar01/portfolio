const nav = document.querySelector(".nav");
const navLinks = [...document.querySelectorAll(".nav-link")];
const navSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
const contactMeLink = document.querySelector(".button-primary");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let scrollAnimationFrame = null;

function updateActiveNavSection() {
  const activationLine = nav.getBoundingClientRect().bottom + 32;
  let activeSection = navSections[0];

  navSections.forEach((section) => {
    if (section.getBoundingClientRect().top <= activationLine) {
      activeSection = section;
    }
  });

  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    activeSection = navSections[navSections.length - 1];
  }

  navLinks.forEach((link) => {
    const isActive = link.hash === `#${activeSection.id}`;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function stopScrollAnimation() {
  if (scrollAnimationFrame !== null) {
    window.cancelAnimationFrame(scrollAnimationFrame);
    scrollAnimationFrame = null;
  }
}

function scrollToSection(section) {
  stopScrollAnimation();

  const startY = window.scrollY;
  const navOffset = nav.getBoundingClientRect().bottom + 16;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const targetY = Math.max(
    0,
    Math.min(maxScroll, startY + section.getBoundingClientRect().top - navOffset),
  );

  if (reducedMotion.matches || Math.abs(targetY - startY) < 1) {
    window.scrollTo(0, targetY);
    updateActiveNavSection();
    return;
  }

  const startTime = performance.now();
  const duration = 1200;

  function animateScroll(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const easedProgress =
      progress < 0.5
        ? 4 * progress ** 3
        : 1 - ((-2 * progress + 2) ** 3) / 2;

    window.scrollTo(0, startY + (targetY - startY) * easedProgress);

    if (progress < 1) {
      scrollAnimationFrame = window.requestAnimationFrame(animateScroll);
    } else {
      scrollAnimationFrame = null;
      updateActiveNavSection();
    }
  }

  scrollAnimationFrame = window.requestAnimationFrame(animateScroll);
}

function handleSectionLinkClick(event) {
  const link = event.currentTarget;
  const section = document.querySelector(link.hash);
  if (!section) {
    return;
  }

  event.preventDefault();
  if (window.location.hash !== link.hash) {
    window.history.pushState(null, "", link.hash);
  }
  scrollToSection(section);
}

[...navLinks, contactMeLink].forEach((link) => {
  link.addEventListener("click", handleSectionLinkClick);
});

window.addEventListener("scroll", updateActiveNavSection, { passive: true });
window.addEventListener("resize", updateActiveNavSection);
window.addEventListener("load", updateActiveNavSection, { once: true });
window.addEventListener("wheel", stopScrollAnimation, { passive: true });
window.addEventListener("touchmove", stopScrollAnimation, { passive: true });
updateActiveNavSection();

const contactForm = document.querySelector("#contact-form");
const contactFormStatus = document.querySelector("#contact-form-status");
const contactSubmitButton = contactForm.querySelector('[type="submit"]');
const contactFormEndpoint = "https://formspree.io/f/xbgyqevo";

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!contactForm.reportValidity()) {
    return;
  }

  const formData = new FormData(contactForm);
  formData.append("_subject", `Portfolio inquiry from ${formData.get("name")}`);
  contactSubmitButton.disabled = true;
  contactFormStatus.textContent = "Sending your message...";
  contactFormStatus.hidden = false;

  let response;
  try {
    response = await fetch(contactFormEndpoint, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    console.error("Contact form submission failed.", error);
    contactFormStatus.textContent =
      "Could not send your message. Check your connection and try again.";
    contactSubmitButton.disabled = false;
    return;
  }

  contactSubmitButton.disabled = false;
  if (!response.ok) {
    contactFormStatus.textContent =
      `Message not sent (Formspree returned ${response.status}). Please try again.`;
    return;
  }

  contactForm.reset();
  contactFormStatus.textContent = "Thanks for reaching out! Your message has been sent.";
});

// Edit these entries to update project content; card text is used when name or subtitle is blank/default.
const projects = [
  {
    id: "web-development",
    name: "Resume Builder",
    category: "Web Development",
    subtitle: "A modern resume building application.",
    description: "Developed a Resume Builder web application to create professional resumes with customizable sections and clean, structured layouts.",
    features: ["Resume creation, personal details, education, skills management, live preview, PDF download"],
    technologies: ["HTML5, CSS3, JavaScript, jsPDF"],
    cardImageUrl: "assets/projects/resume builder.png",
    screenshotUrl: "assets/projects/resume builder.png",
    liveUrl: "https://cvcorner.netlify.app/",
    githubUrl: "https://github.com/shivachahar01/resume-builder",
  },
  {
    id: "data-analytics",
    name: "",
    category: "Data Analytics",
    subtitle: "Project details not provided yet.",
    description: "Project description not provided yet.",
    features: ["Project features not provided yet."],
    technologies: ["Project technologies not provided yet."],
    cardImageUrl: null,
    screenshotUrl: null,
    liveUrl: null,
    githubUrl: null,
  },
  {
    id: "ai-machine-learning",
    name: "",
    category: "AI & Machine Learning",
    subtitle: "Project details not provided yet.",
    description: "Project description not provided yet.",
    features: ["Project features not provided yet."],
    technologies: ["Project technologies not provided yet."],
    cardImageUrl: null,
    screenshotUrl: null,
    liveUrl: null,
    githubUrl: null,
  },
  {
    id: "power-bi",
    name: "Portfolio website",
    category: "Power BI Dashboard",
    subtitle: "Project details not provided yet.",
    description: "Personal portfolio website showcasing my projects, skills and experience as a developer. Built with HTML, CSS and JavaScript.",
    features: ["Responsive design, smooth navigation, skills and projects showcase, achievements, resume download and easy contact options."],
    technologies: ["HTML, CSS and JavaScript, with GitHub for version control and Netlify for deployment."],
    cardImageUrl: "assets/portfolio.jpg",
    screenshotUrl: "assets/portfolio.jpg",
    liveUrl: "https://krishanveerportfolio.netlify.app/",
    githubUrl: "https://github.com/shivachahar01/portfolio",
  },
];

const projectCards = document.querySelectorAll(".project-card");
const projectById = new Map(projects.map((project) => [project.id, project]));

function getProjectTitle(project) {
  const name = typeof project.name === "string" ? project.name.trim() : "";
  return name || project.category;
}

projectCards.forEach((card) => {
  const project = projectById.get(card.dataset.projectId);
  if (!project) {
    throw new Error(`Missing project data for card "${card.dataset.projectId}".`);
  }

  const titleElement = card.querySelector(".project-card-info h3");
  const titleFromCard = titleElement.textContent.trim();
  if (!project.name.trim() && titleFromCard) {
    project.name = titleFromCard;
  }
  titleElement.textContent = getProjectTitle(project);

  const subtitleElement = card.querySelector(".project-card-info p");
  const subtitleFromCard = subtitleElement.textContent.trim();
  if (
    (!project.subtitle || project.subtitle === "Project details not provided yet.") &&
    subtitleFromCard
  ) {
    project.subtitle = subtitleFromCard;
  }
  subtitleElement.textContent = project.subtitle || "Project details not provided yet.";

  const previewImage = card.querySelector("[data-project-image]");
  if (previewImage) {
    if (project.cardImageUrl) {
      previewImage.src = project.cardImageUrl;
      previewImage.alt = `${getProjectTitle(project)} project screenshot`;
      previewImage.hidden = false;
    } else {
      previewImage.removeAttribute("src");
      previewImage.hidden = true;
    }
  }
});

if (projectCards.length !== projects.length) {
  throw new Error("Project card count does not match the project data.");
}

const projectsViewport = document.querySelector(".projects-viewport");
const projectsTrack = document.querySelector(".projects-track");
const projectsCount = document.querySelector(".projects-count");
const projectModalBackdrop = document.querySelector("#project-modal-backdrop");
const projectWindow = document.querySelector("#project-window");
const projectWindowTitle = document.querySelector("#project-window-title");
const projectDescription = document.querySelector("#project-description");
const projectFeatures = document.querySelector("#project-features");
const projectTech = document.querySelector("#project-tech");
const projectScreenshot = document.querySelector("#project-screenshot");
const projectScreenshotPlaceholder = document.querySelector("#project-screenshot-placeholder");
const projectLiveLink = document.querySelector("#project-live-link");
const projectLivePlaceholder = document.querySelector("#project-live-placeholder");
const projectGithubLink = document.querySelector("#project-github");
const projectGithubPlaceholder = document.querySelector("#project-github-placeholder");
const minimizedProjectBar = document.querySelector("#project-minimized-bar");
const minimizedProjectTitle = document.querySelector("#minimized-window-title");
const closeProjectButton = document.querySelector(".window-control-close");
const minimizeProjectButton = document.querySelector(".window-control-minimize");
const fullscreenProjectButton = document.querySelector(".window-control-fullscreen");

let projectFocusReturn = null;
let lastProjectWindowFocus = null;

function populateProjectList(list, values) {
  list.replaceChildren(
    ...values.map((value) => {
      const item = document.createElement("li");
      item.textContent = value;
      return item;
    }),
  );
}

function populateProjectLink(link, placeholder, url, accessibleName) {
  if (url) {
    link.href = url;
    link.setAttribute("aria-label", accessibleName);
    link.hidden = false;
    placeholder.hidden = true;
    return;
  }

  link.removeAttribute("href");
  link.hidden = true;
  placeholder.hidden = false;
}

function populateProjectWindow(project) {
  const projectTitle = getProjectTitle(project);
  projectWindowTitle.textContent = projectTitle;
  projectDescription.textContent = project.description;
  populateProjectList(projectFeatures, project.features);
  populateProjectList(projectTech, project.technologies);
  minimizedProjectTitle.textContent = projectTitle;

  if (project.screenshotUrl) {
    projectScreenshot.src = project.screenshotUrl;
    projectScreenshot.alt = `${projectTitle} project screenshot`;
    projectScreenshot.hidden = false;
    projectScreenshotPlaceholder.hidden = true;
  } else {
    projectScreenshot.removeAttribute("src");
    projectScreenshot.hidden = true;
    projectScreenshotPlaceholder.hidden = false;
  }

  populateProjectLink(
    projectLiveLink,
    projectLivePlaceholder,
    project.liveUrl,
    `Open ${projectTitle} live project in a new tab`,
  );
  populateProjectLink(
    projectGithubLink,
    projectGithubPlaceholder,
    project.githubUrl,
    `Open ${projectTitle} GitHub repository in a new tab`,
  );
}

function openProjectWindow(project, trigger) {
  projectFocusReturn = trigger;
  lastProjectWindowFocus = closeProjectButton;
  populateProjectWindow(project);
  projectWindow.classList.toggle(
    "is-fullscreen",
    window.matchMedia("(max-width: 640px)").matches,
  );
  const isFullscreen = projectWindow.classList.contains("is-fullscreen");
  fullscreenProjectButton.setAttribute("aria-pressed", String(isFullscreen));
  fullscreenProjectButton.setAttribute(
    "aria-label",
    isFullscreen ? "Exit full screen" : "Enter full screen",
  );
  projectWindow.hidden = false;
  minimizedProjectBar.hidden = true;
  projectModalBackdrop.classList.remove("is-minimized");
  projectModalBackdrop.hidden = false;
  document.body.classList.add("project-modal-open");
  document.querySelector(".project-window-body").scrollTop = 0;
  closeProjectButton.focus();
}

function closeProjectWindow() {
  projectWindow.hidden = true;
  minimizedProjectBar.hidden = true;
  projectModalBackdrop.hidden = true;
  projectModalBackdrop.classList.remove("is-minimized");
  projectWindow.classList.remove("is-fullscreen");
  document.body.classList.remove("project-modal-open");

  if (projectFocusReturn && projectFocusReturn.isConnected) {
    projectFocusReturn.focus();
  }
}

function minimizeProjectWindow() {
  if (projectWindow.hidden) {
    return;
  }

  projectWindow.hidden = true;
  minimizedProjectBar.hidden = false;
  projectModalBackdrop.classList.add("is-minimized");
  document.body.classList.remove("project-modal-open");
  minimizedProjectBar.focus();
}

function restoreProjectWindow() {
  projectWindow.hidden = false;
  minimizedProjectBar.hidden = true;
  projectModalBackdrop.classList.remove("is-minimized");
  document.body.classList.add("project-modal-open");
  const focusTarget =
    lastProjectWindowFocus && lastProjectWindowFocus.isConnected
      ? lastProjectWindowFocus
      : projectWindow;
  focusTarget.focus();
}

projectCards.forEach((card) => {
  const project = projectById.get(card.dataset.projectId);
  const openButton = card.querySelector("[data-project-open]");
  openButton.setAttribute(
    "aria-label",
    `Open ${getProjectTitle(project)} project details`,
  );
  openButton.addEventListener("click", () => openProjectWindow(project, openButton));
});

projectWindow.addEventListener("focusin", (event) => {
  lastProjectWindowFocus = event.target;
});
closeProjectButton.addEventListener("click", closeProjectWindow);
minimizeProjectButton.addEventListener("click", minimizeProjectWindow);
fullscreenProjectButton.addEventListener("click", () => {
  const isFullscreen = projectWindow.classList.toggle("is-fullscreen");
  fullscreenProjectButton.setAttribute("aria-pressed", String(isFullscreen));
  fullscreenProjectButton.setAttribute(
    "aria-label",
    isFullscreen ? "Exit full screen" : "Enter full screen",
  );
});
minimizedProjectBar.addEventListener("click", restoreProjectWindow);
projectModalBackdrop.addEventListener("click", (event) => {
  if (event.target === projectModalBackdrop && !projectWindow.hidden) {
    closeProjectWindow();
  }
});
document.addEventListener("keydown", (event) => {
  if (projectModalBackdrop.hidden) {
    return;
  }

  if (event.key === "Escape") {
    event.preventDefault();
    closeProjectWindow();
    return;
  }

  if (event.key !== "Tab" || projectWindow.hidden) {
    return;
  }

  const focusable = [...projectWindow.querySelectorAll("button:not(:disabled), a[href]")]
    .filter((element) => !element.hidden && element.getClientRects().length > 0);
  if (focusable.length === 0) {
    event.preventDefault();
    projectWindow.focus();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && (document.activeElement === first || document.activeElement === projectWindow)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

const previousProjectButtons = document.querySelectorAll("[data-projects-prev]");
const nextProjectButtons = document.querySelectorAll("[data-projects-next]");

function getProjectStep() {
  const gap = Number.parseFloat(window.getComputedStyle(projectsTrack).columnGap) || 0;
  return projectsTrack.querySelector(".project-card").getBoundingClientRect().width + gap;
}

function updateProjectControls() {
  const maxScroll = Math.max(0, projectsViewport.scrollWidth - projectsViewport.clientWidth);
  const step = getProjectStep();
  const pages = step > 0 ? Math.round(maxScroll / step) + 1 : 1;
  const page = Math.min(Math.round(projectsViewport.scrollLeft / step) + 1, pages);

  previousProjectButtons.forEach((button) => {
    button.disabled = projectsViewport.scrollLeft <= 3;
  });
  nextProjectButtons.forEach((button) => {
    button.disabled = maxScroll - projectsViewport.scrollLeft <= 3;
  });
  projectsCount.textContent = `${String(page).padStart(2, "0")} / ${String(pages).padStart(2, "0")}`;
}

function moveProjects(direction) {
  const maxScroll = Math.max(0, projectsViewport.scrollWidth - projectsViewport.clientWidth);
  const nextPosition = Math.max(
    0,
    Math.min(maxScroll, projectsViewport.scrollLeft + getProjectStep() * direction),
  );
  projectsViewport.scrollTo({
    left: nextPosition,
    behavior: reducedMotion.matches ? "auto" : "smooth",
  });
}

previousProjectButtons.forEach((button) => {
  button.addEventListener("click", () => moveProjects(-1));
});
nextProjectButtons.forEach((button) => {
  button.addEventListener("click", () => moveProjects(1));
});
projectsViewport.addEventListener("scroll", updateProjectControls, { passive: true });
window.addEventListener("resize", updateProjectControls);
updateProjectControls();

const roles = [
  "Data Analyst",
  "Web Developer",
  "AI & ML Enthusiast",
];

const typingText = document.querySelector("#typing-text");
const caret = document.querySelector(".caret");
function showStaticRole() {
  typingText.textContent = roles[0];
  caret.style.animation = "none";
  caret.style.opacity = "1";
}

let roleIndex = 0;
let characterIndex = 0;
let deleting = false;
let typingTimer;

function runTypingEffect() {
  window.clearTimeout(typingTimer);

  if (reducedMotion.matches) {
    showStaticRole();
    return;
  }

  const role = roles[roleIndex];
  typingText.textContent = role.slice(0, characterIndex);

  if (!deleting && characterIndex < role.length) {
    characterIndex += 1;
    typingTimer = window.setTimeout(runTypingEffect, 100);
    return;
  }

  if (!deleting) {
    deleting = true;
    typingTimer = window.setTimeout(runTypingEffect, 1500);
    return;
  }

  if (characterIndex > 0) {
    characterIndex -= 1;
    typingTimer = window.setTimeout(runTypingEffect, 50);
    return;
  }

  deleting = false;
  roleIndex = (roleIndex + 1) % roles.length;
  typingTimer = window.setTimeout(runTypingEffect, 100);
}

runTypingEffect();

reducedMotion.addEventListener("change", runTypingEffect);
