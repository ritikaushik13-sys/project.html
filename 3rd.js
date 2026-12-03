// Learnify — Interactive UI & Course Filtering Logic

document.addEventListener("DOMContentLoaded", () => {
  const navToggleBtn = document.getElementById("nav-toggle-btn");
  const primaryNav = document.getElementById("primary-nav");
  const searchForm = document.getElementById("hero-search-form");
  const searchInput = document.getElementById("hero-search-input");
  const categoryCards = document.querySelectorAll(".category-card");
  const courseCards = Array.from(document.querySelectorAll(".course-card"));
  const courseGrid = document.getElementById("course-grid");
  const resultsBadge = document.getElementById("results-badge");
  const levelCheckboxes = document.querySelectorAll(".level-filter");
  const durationRadios = document.querySelectorAll('input[name="duration"]');
  const featureCheckboxes = document.querySelectorAll(".feature-filter");
  const resetFiltersBtn = document.getElementById("reset-filters-btn");
  const inquiryForm = document.getElementById("inquiry-form");
  const formStatus = document.getElementById("form-status");

  let selectedCategory = "ALL";
  let searchQuery = "";

  // 1. Mobile Navigation Toggle
  if (navToggleBtn && primaryNav) {
    navToggleBtn.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("open");
      navToggleBtn.setAttribute("aria-expanded", String(isOpen));
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("open");
        navToggleBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Apply All Active Course Filters
  function filterCourses() {
    const activeLevels = Array.from(levelCheckboxes)
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);

    const selectedDuration =
      Array.from(durationRadios).find((radio) => radio.checked)?.value || "all";

    const activeFeatures = Array.from(featureCheckboxes)
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);

    let visibleCount = 0;

    courseCards.forEach((card) => {
      const cardCategory = card.dataset.category;
      const cardLevel = card.dataset.level;
      const cardDuration = card.dataset.duration;
      const cardFeatures = (card.dataset.features || "").split(",");
      const cardText = card.textContent.toLowerCase();

      const matchesCategory =
        selectedCategory === "ALL" || cardCategory === selectedCategory;
      const matchesLevel =
        activeLevels.length === 0 || activeLevels.includes(cardLevel);
      const matchesDuration =
        selectedDuration === "all" || cardDuration === selectedDuration;
      const matchesFeatures = activeFeatures.every((feat) =>
        cardFeatures.includes(feat)
      );
      const matchesSearch =
        !searchQuery || cardText.includes(searchQuery.toLowerCase());

      const isVisible =
        matchesCategory &&
        matchesLevel &&
        matchesDuration &&
        matchesFeatures &&
        matchesSearch;

      card.classList.toggle("hidden", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    // Update badge text
    const labelParts = [];
    if (selectedCategory !== "ALL") labelParts.push(selectedCategory);
    if (searchQuery) labelParts.push(`"${searchQuery}"`);
    const suffix = labelParts.length ? ` for ${labelParts.join(" · ")}` : "";
    resultsBadge.textContent = `Showing ${visibleCount} Course${visibleCount === 1 ? "" : "s"}${suffix}`;

    // Show or remove empty state message
    let emptyState = document.getElementById("empty-course-state");
    if (visibleCount === 0) {
      if (!emptyState) {
        emptyState = document.createElement("div");
        emptyState.id = "empty-course-state";
        emptyState.className = "empty-state";
        emptyState.innerHTML =
          "<p>No courses match your current filters. Try adjusting your selections or click <strong>Reset Filters</strong>.</p>";
        courseGrid.appendChild(emptyState);
      }
    } else if (emptyState) {
      emptyState.remove();
    }
  }

  // 3. Category Card Click Filtering
  categoryCards.forEach((card) => {
    card.addEventListener("click", () => {
      const clickedCategory = card.dataset.category;
      if (selectedCategory === clickedCategory) {
        selectedCategory = "ALL";
        card.classList.remove("active");
      } else {
        categoryCards.forEach((c) => c.classList.remove("active"));
        selectedCategory = clickedCategory;
        card.classList.add("active");
      }
      filterCourses();
    });
  });

  // 4. Hero Search Form
  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      searchQuery = searchInput.value.trim();
      filterCourses();
      document.getElementById("courses")?.scrollIntoView({ behavior: "smooth" });
    });

    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.trim();
      filterCourses();
    });
  }

  // 5. Sidebar Filter Listeners & Reset
  levelCheckboxes.forEach((cb) => cb.addEventListener("change", filterCourses));
  durationRadios.forEach((radio) => radio.addEventListener("change", filterCourses));
  featureCheckboxes.forEach((cb) => cb.addEventListener("change", filterCourses));

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      selectedCategory = "ALL";
      searchQuery = "";
      if (searchInput) searchInput.value = "";
      categoryCards.forEach((c) => c.classList.remove("active"));

      levelCheckboxes.forEach((cb) => (cb.checked = true));
      durationRadios.forEach((radio) => (radio.checked = radio.value === "all"));
      featureCheckboxes.forEach((cb) => {
        cb.checked = cb.value !== "mentor";
      });

      filterCourses();
    });
  }

  // 6. Inquiry Form Submission Feedback
  if (inquiryForm && formStatus) {
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameVal = document.getElementById("full-name")?.value.trim() || "Learner";
      const trackSelect = document.getElementById("track-select");
      const trackLabel =
        trackSelect?.options[trackSelect.selectedIndex]?.text || "your selected track";

      formStatus.textContent = `Thank you, ${nameVal}! Your inquiry for ${trackLabel} has been recorded.`;
      inquiryForm.reset();
    });
  }

  // Initial filter sync
  filterCourses();
});