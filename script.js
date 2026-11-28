
(() => {
    "use strict";

    function initProjectFilter() {
        const projectsSection = document.querySelector("#projects");
        const projectsGrid = projectsSection?.querySelector(".projects-grid");

        if (!projectsSection || !projectsGrid) return;

        const cards = Array.from(
            projectsGrid.querySelectorAll(".project-card")
        );

        if (cards.length === 0) return;

        // Получаем категории из существующих карточек.
        const categories = [
            ...new Set(
                cards.flatMap(card =>
                    Array.from(
                        card.querySelectorAll(".project-tags span")
                    )
                    .map(tag => tag.textContent.trim())
                    .filter(Boolean)
                )
            )
        ].sort((a, b) => a.localeCompare(b));

        // Создаём панель фильтрации.
        const filterPanel = document.createElement("div");
        filterPanel.className = "project-filters";
        filterPanel.setAttribute("role", "group");
        filterPanel.setAttribute(
            "aria-label",
            "Фильтр проектов"
        );

        const filterButtons = [];

        function createFilterButton(label, category) {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "project-filter-button";
            button.textContent = label;
            button.dataset.filter = category;

            button.setAttribute(
                "aria-pressed",
                String(category === "all")
            );

            button.addEventListener("click", () => {
                applyFilter(category);
            });

            filterPanel.append(button);
            filterButtons.push(button);
        }

        createFilterButton("Все проекты", "all");

        categories.forEach(category => {
            createFilterButton(category, category);
        });

        // Сообщение при отсутствии результатов.
        const emptyMessage = document.createElement("p");

        emptyMessage.className = "project-filter-empty";
        emptyMessage.textContent =
            "По выбранной категории проектов пока нет.";

        emptyMessage.setAttribute("role", "status");
        emptyMessage.setAttribute("aria-live", "polite");
        emptyMessage.hidden = true;

        // Стили фильтра.
        const style = document.createElement("style");

        style.textContent = `
            .project-filters {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
                margin: -20px 0 30px;
            }

            .project-filter-button {
                border: 1px solid var(--border, #e7e7e5);
                border-radius: 30px;
                padding: 9px 16px;
                background: var(--surface, #fff);
                color: var(--text, #20212b);
                font: inherit;
                font-size: 12px;
                cursor: pointer;
                transition: 0.2s;
            }

            .project-filter-button:hover,
            .project-filter-button[aria-pressed="true"] {
                background: var(--dark, #222433);
                border-color: var(--dark, #222433);
                color: #fff;
            }

            .project-filter-button:focus-visible {
                outline: 3px solid var(--accent, #7770b5);
                outline-offset: 3px;
            }

            .project-filter-empty {
                grid-column: 1 / -1;
                padding: 30px 20px;
                color: var(--muted, #777986);
                text-align: center;
                background: var(--surface, #fff);
                border: 1px dashed var(--border, #e7e7e5);
                border-radius: 12px;
            }

            .project-card[hidden] {
                display: none !important;
            }
        `;

        document.head.append(style);

        // Добавляем фильтр перед карточками.
        projectsGrid.before(filterPanel);
        projectsGrid.append(emptyMessage);

        function applyFilter(category) {
            let visibleCount = 0;

            cards.forEach(card => {
                const cardCategories = Array.from(
                    card.querySelectorAll(".project-tags span")
                ).map(tag => tag.textContent.trim());

                const matches =
                    category === "all" ||
                    cardCategories.includes(category);

                card.hidden = !matches;

                if (matches) visibleCount++;
            });

            // Обновляем активную кнопку.
            filterButtons.forEach(button => {
                const isActive =
                    button.dataset.filter === category;

                button.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );
            });

            // Показываем сообщение, если совпадений нет.
            emptyMessage.hidden = visibleCount !== 0;
        }

        // Навигация клавиатурой.
        filterPanel.addEventListener("keydown", event => {
            const keys = [
                "ArrowRight",
                "ArrowLeft",
                "Home",
                "End"
            ];

            if (!keys.includes(event.key)) return;

            const currentIndex =
                filterButtons.indexOf(document.activeElement);

            if (currentIndex === -1) return;

            event.preventDefault();

            let nextIndex = currentIndex;

            if (event.key === "ArrowRight") {
                nextIndex =
                    (currentIndex + 1) % filterButtons.length;
            }

            if (event.key === "ArrowLeft") {
                nextIndex =
                    (currentIndex - 1 + filterButtons.length) %
                    filterButtons.length;
            }

            if (event.key === "Home") {
                nextIndex = 0;
            }

            if (event.key === "End") {
                nextIndex = filterButtons.length - 1;
            }

            filterButtons[nextIndex].focus();
        });
    }

    // Запуск после загрузки HTML.
    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initProjectFilter
        );
    } else {
        initProjectFilter();
    }
})();
