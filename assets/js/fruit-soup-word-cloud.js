(() => {
    async function fetchData(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Recipe data returned HTTP ${response.status}`);
        return response.json();
    }

    function indexRecipesByIngredient(ingredientRecords, recipes) {
        const matches = new Map();

        // The ingredient file records one-based positions in the compiled recipe file.
        if (ingredientRecords.length !== recipes.length ||
            new Set(ingredientRecords.map((record) => record.source_recipe_number)).size !== recipes.length) {
            throw new Error('Ingredient records do not match the compiled recipe list');
        }

        for (const {source_recipe_number, ingredients} of ingredientRecords) {
            const recipe = recipes[source_recipe_number - 1];
            if (!recipe) throw new Error(`Missing compiled recipe ${source_recipe_number}`);
            for (const ingredient of new Set(ingredients)) {
                if (!matches.has(ingredient)) matches.set(ingredient, []);
                matches.get(ingredient).push(recipe);
            }
        }
        return matches;
    }

    function appendRecipeBlock(body, block) {
        const lines = block.split(/\r?\n/).map((line) => line.trim());
        const introduction = lines[0].endsWith(':') ? lines.shift() : '';
        const quantity = /^(?:(?:scant\s+)?(?:\d+(?=[\s/-]|$)|[¼½¾⅓⅔⅛⅜⅝⅞])|(?:dash|pinch|few grains)\b|juice (?:of|from)\s+\d)/i;
        const direction = /^(?:\d+[.)]\s+|(?:add|bake|boil|bring|chill|combine|cook|cover|cut|drain|let|mix|peel|place|pour|refrigerate|remove|serve|simmer|soak|stir|turn|wash)\b)/i;

        // Keep prose together unless this is a long ingredient list with, at most, a few unmeasured entries.
        const ingredients = lines.length >= 6 &&
            lines.filter((line) => quantity.test(line)).length >= lines.length - 2 &&
            !lines.some((line) => direction.test(line));
        if (!ingredients || introduction) {
            const paragraph = document.createElement('p');
            paragraph.textContent = ingredients ? introduction : block;
            body.append(paragraph);
        }
        if (!ingredients) return;

        const list = document.createElement('ul');
        list.className = 'fruit-soup-recipe-ingredients';
        list.setAttribute('role', 'list');
        for (const line of lines) {
            const item = document.createElement('li');
            item.textContent = line;
            list.append(item);
        }
        body.append(list);
    }

    function recipeCard(recipe) {
        const card = document.createElement('article');
        card.className = 'salad-recipe-card';

        const title = document.createElement('h3');
        title.className = 'salad-recipe-title';
        title.textContent = recipe.title;
        const source = document.createElement('span');
        source.className = 'fruit-soup-recipe-source';
        const cookbook = document.createElement('cite');
        cookbook.textContent = recipe.cookbook_title;
        source.append(cookbook);
        const year = recipe.call_number?.trim().match(/-(\d{4})$/)?.[1];
        if (year) {
            const date = document.createElement('time');
            date.dateTime = year;
            date.textContent = year;
            source.append(' (', date, ')');
        }
        title.append(source);

        const body = document.createElement('div');
        body.className = 'salad-recipe-body';
        for (const block of recipe.full_text.trim().split(/\r?\n\s*\r?\n/)) {
            appendRecipeBlock(body, block);
        }

        const credit = document.createElement('footer');
        credit.className = 'salad-recipe-credit';
        credit.textContent = recipe.organization;
        card.append(title, body, credit);
        return card;
    }

    function renderIngredientRanking(section, entries, limit, onSelect) {
        const ranked = entries
            .sort((a, b) => b.recipes.length - a.recipes.length || a.ingredient.localeCompare(b.ingredient, 'en'))
            .slice(0, limit);
        const rows = ranked.map((entry) => {
            const row = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('aria-label', `${entry.ingredient}, ${entry.recipes.length} recipes`);
            button.setAttribute('aria-pressed', 'false');
            button.style.setProperty('--pairing-size', `${100 * entry.recipes.length / ranked[0].recipes.length}%`);
            const count = document.createElement('span');
            count.textContent = entry.recipes.length;
            button.append(entry.ingredient, count);
            button.addEventListener('click', () => onSelect(button, entry));
            row.append(button);
            return row;
        });
        section.querySelector('ol').replaceChildren(...rows);
    }

    function connectCarousel(art, carousel, comparisons, matches, allRecipes) {
        const heading = carousel.querySelector('h2');
        const pairings = comparisons.querySelector('.fruit-soup-pairings');
        const pairingsHeading = pairings.querySelector('h3');
        const unpaired = comparisons.querySelector('.fruit-soup-unpaired');
        const unpairedHeading = unpaired.querySelector('h3');
        const unpairedNote = unpaired.querySelector('p');
        const controls = carousel.querySelector('.fruit-soup-carousel-controls');
        const position = carousel.querySelector('.fruit-soup-carousel-position');
        const card = carousel.querySelector('.fruit-soup-carousel-card');
        const previous = carousel.querySelector('.fruit-soup-carousel-previous');
        const next = carousel.querySelector('.fruit-soup-carousel-next');
        const viewAll = carousel.querySelector('.fruit-soup-carousel-view-all');
        let selectedIngredient;
        let recipes = allRecipes;
        let currentIndex = 0;

        function restoreSelection() {
            for (const target of art.querySelectorAll('[data-ingredient]')) {
                target.setAttribute('aria-pressed', String(target.dataset.ingredient === selectedIngredient));
            }
        }

        function showRecipe() {
            card.replaceChildren(recipeCard(recipes[currentIndex]));
            position.textContent = `Recipe ${currentIndex + 1} of ${recipes.length}`;
            previous.hidden = next.hidden = recipes.length === 1;
            previous.setAttribute('aria-disabled', String(currentIndex === 0));
            next.setAttribute('aria-disabled', String(currentIndex === recipes.length - 1));
        }

        function showResults(title, results) {
            heading.textContent = title;
            recipes = results;
            currentIndex = 0;
            showRecipe();
        }

        function showComparisons(ingredient, ingredientRecipes, color) {
            const ingredientRecipeSet = new Set(ingredientRecipes);
            const paired = [];
            const neverPaired = [];
            for (const [other, candidates] of matches) {
                if (other === ingredient) continue;
                const shared = candidates.filter((recipe) => ingredientRecipeSet.has(recipe));
                if (shared.length) {
                    paired.push({ingredient: other, recipes: shared, title: `Recipes with ${ingredient} and ${other}`});
                } else {
                    neverPaired.push({ingredient: other, recipes: candidates, title: `Recipes with ${other}`});
                }
            }

            let activeButton;
            function selectResult(button, entry) {
                const clearResult = activeButton === button;
                activeButton?.setAttribute('aria-pressed', 'false');
                activeButton = clearResult ? undefined : button;
                activeButton?.setAttribute('aria-pressed', 'true');
                if (clearResult) {
                    showResults(`Recipes with ${ingredient}`, ingredientRecipes);
                } else {
                    showResults(entry.title, entry.recipes);
                }
                heading.focus();
            }

            pairingsHeading.textContent = `Most commonly paired with ${ingredient}`;
            pairings.style.setProperty('--pairing-accent', color);
            pairings.hidden = paired.length === 0;
            renderIngredientRanking(pairings, paired, 10, selectResult);

            unpairedHeading.textContent = `Never paired with ${ingredient}`;
            unpairedNote.textContent = neverPaired.length
                ? 'Ranked by how many recipes list each ingredient. Select one to view its recipes.'
                : `Every other ingredient appears with ${ingredient} in at least one recipe.`;
            renderIngredientRanking(unpaired, neverPaired, 5, selectResult);
            comparisons.hidden = false;
        }

        function stepRecipe(offset) {
            const index = currentIndex + offset;
            if (index < 0 || index >= recipes.length) return;
            currentIndex = index;
            showRecipe();
            if (card.getBoundingClientRect().top < controls.getBoundingClientRect().bottom) {
                heading.scrollIntoView({block: 'start'});
            }
        }

        function setIngredientFilter(target) {
            selectedIngredient = target?.dataset.ingredient;
            if (selectedIngredient) {
                const selectedRecipes = matches.get(selectedIngredient);
                carousel.style.setProperty('--recipe-card-shadow-color', target.dataset.color);
                showResults(`Recipes with ${selectedIngredient}`, selectedRecipes);
                showComparisons(selectedIngredient, selectedRecipes, target.dataset.color);
            } else {
                carousel.style.removeProperty('--recipe-card-shadow-color');
                showResults('All recipes', allRecipes);
                comparisons.hidden = true;
            }
            viewAll.hidden = !selectedIngredient;
            restoreSelection();
            const comparisonHeading = pairings.hidden ? unpairedHeading : pairingsHeading;
            (comparisons.hidden ? heading : comparisonHeading).focus();
        }

        art.addEventListener('click', (event) => {
            const target = event.target.closest('button[data-ingredient]');
            if (target) {
                setIngredientFilter(target.dataset.ingredient === selectedIngredient ? undefined : target);
            }
        });

        viewAll.addEventListener('click', () => setIngredientFilter());
        previous.addEventListener('click', () => stepRecipe(-1));
        next.addEventListener('click', () => stepRecipe(1));
        carousel.addEventListener('keydown', (event) => {
            if (recipes.length < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                stepRecipe(event.key === 'ArrowLeft' ? -1 : 1);
            }
        });

        showRecipe();
        carousel.hidden = false;
        return restoreSelection;
    }

    function packIngredients(CloudLayout, ingredients, width) {
        const highest = ingredients[0][1];
        const largestSize = Math.min(78, 16 + width / 10);
        const layout = new CloudLayout()
            .size([width, width < 380 ? 780 : Math.max(460, Math.round(width * .7))])
            .overflow(false)
            .random(() => .25);

        const sprites = ingredients.map(([ingredient, count], index) => {
            const sprite = layout.getSprite(ingredient, {
                font: 'Georgia, serif',
                weight: count >= 10 ? 700 : 400,
                size: 14 + (largestSize - 14) * Math.sqrt((count - 1) / Math.max(1, highest - 1)),
                padding: 3,
                rotate: index > 7 && index % 7 === 0 && ingredient.length <= 13 ? 90 : 0,
                datum: {count, index}
            });
            if (!sprite) throw new Error(`Could not draw ingredient: ${ingredient}`);
            return sprite;
        });

        const place = (sprite) => layout.place(sprite, {x: 0, y: 0});
        const placed = sprites.map(place);
        // Give the cloud room to grow if any ingredient could not fit inside the first rectangle.
        if (placed.includes(null)) {
            layout.overflow(true);
            for (let index = 0; index < placed.length; index++) {
                if (!placed[index]) placed[index] = place(sprites[index]);
                if (!placed[index]) throw new Error(`Could not place ingredient: ${sprites[index].text}`);
            }
        }
        return {placed, bounds: layout.bounds()};
    }

    function addCountTarget(word, tooltip, width, height, recipeCount, box) {
        const {left, top, targetWidth, targetHeight} = box;
        const target = document.createElement('button');
        const countText = `${word.text} · ${word.datum.count} of ${recipeCount} recipes`;
        target.type = 'button';
        target.className = 'fruit-soup-cloud-target';
        target.dataset.ingredient = word.text;
        target.setAttribute('aria-label', countText);
        target.style.left = `${left}px`;
        target.style.top = `${top}px`;
        target.style.width = `${targetWidth}px`;
        target.style.height = `${targetHeight}px`;

        function showCount() {
            tooltip.textContent = countText;
            tooltip.hidden = false;
            const centered = left + (targetWidth - tooltip.offsetWidth) / 2;
            tooltip.style.left = `${Math.max(8, Math.min(centered, width - tooltip.offsetWidth - 8))}px`;
            const above = top - tooltip.offsetHeight - 5;
            tooltip.style.top = `${above >= 0 ? above : Math.min(top + targetHeight + 5, height - tooltip.offsetHeight)}px`;
        }

        target.addEventListener('pointerenter', showCount);
        target.addEventListener('pointerleave', () => {
            if (document.activeElement !== target) tooltip.hidden = true;
        });
        target.addEventListener('focus', showCount);
        target.addEventListener('blur', () => { tooltip.hidden = true; });
        target.addEventListener('click', showCount);
        target.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') tooltip.hidden = true;
        });
        return target;
    }

    function renderCloud(art, CloudLayout, ingredients, recipeCount, width) {
        const margin = width < 400 ? 12 : 24;
        const available = width - 2 * margin;
        const {placed, bounds: [min, max]} = packIngredients(CloudLayout, ingredients, available);
        const cloudWidth = max.x - min.x;
        const zoom = Math.min(1, available / cloudWidth);
        const height = Math.ceil((max.y - min.y) * zoom) + 2 * margin;
        const originX = (width - cloudWidth * zoom) / 2 - min.x * zoom;
        const originY = margin - min.y * zoom;
        const pixels = window.devicePixelRatio || 1;
        const colors = ['#aa3555', '#297759', '#98532c', '#4568a4'];
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.width = Math.ceil(width * pixels);
        canvas.height = Math.ceil(height * pixels);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const context = canvas.getContext('2d');
        context.scale(pixels, pixels);
        context.textAlign = 'center';
        context.textBaseline = 'alphabetic';

        const tooltip = document.createElement('div');
        tooltip.className = 'fruit-soup-cloud-tooltip';
        tooltip.setAttribute('aria-hidden', 'true');
        tooltip.hidden = true;
        const targets = placed.map((word) => {
            const x = originX + word.x * zoom;
            const y = originY + word.y * zoom;
            const color = colors[word.datum.index % colors.length];
            context.save();
            context.font = `${word.style} ${word.weight} ${word.size * zoom}px ${word.font}`;
            context.fillStyle = color;
            context.translate(x, y);
            context.rotate(word.rotate * Math.PI / 180);
            context.fillText(word.text, 0, 0);
            context.restore();

            const target = addCountTarget(word, tooltip, width, height, recipeCount, {
                left: x + word.x0 * zoom,
                top: y + word.y0 * zoom,
                targetWidth: word.width * zoom,
                targetHeight: word.height * zoom
            });
            target.dataset.color = color;
            return target;
        });
        art.replaceChildren(canvas, ...targets, tooltip);
    }

    async function loadCloud(explorer) {
        const figure = explorer.querySelector('.fruit-soup-cloud');
        const status = figure.querySelector('figcaption');
        status.textContent = 'Loading the fruit soup word cloud…';

        try {
            const [{recipes: ingredientRecords}, recipes] = await Promise.all([
                fetchData(explorer.dataset.ingredientsUrl),
                fetchData(explorer.dataset.recipesUrl)
            ]);
            const matches = indexRecipesByIngredient(ingredientRecords, recipes);
            if (!recipes.length) {
                status.textContent = 'No fruit soup recipes were found.';
                return;
            }
            const art = figure.querySelector('.fruit-soup-cloud-art');
            const carousel = explorer.querySelector('.fruit-soup-carousel');
            const comparisons = explorer.querySelector('.fruit-soup-comparisons');
            const restoreSelection = connectCarousel(art, carousel, comparisons, matches, recipes);
            const ingredients = Array.from(matches, ([ingredient, results]) => [ingredient, results.length])
                .sort(([ingredientA, countA], [ingredientB, countB]) =>
                    countB - countA || ingredientA.localeCompare(ingredientB, 'en')
                );
            if (!ingredients.length) {
                status.textContent = 'No ingredients were found in the fruit soup recipes.';
                return;
            }

            const {default: CloudLayout} = await import('https://cdn.jsdelivr.net/npm/d3-cloud@2.0.1/build/d3-cloud.js');
            let renderedWidth = 0;
            function drawAtCurrentWidth() {
                const width = Math.min(880, figure.clientWidth);
                if (width < 80 || width === renderedWidth) return;

                try {
                    renderCloud(art, CloudLayout, ingredients, recipes.length, width);
                    restoreSelection();
                    renderedWidth = width;
                    art.hidden = false;
                    status.textContent = `${ingredients.length} ingredients across ${recipes.length} recipes. Select an ingredient to see pairings and matching recipes.`;
                } catch (error) {
                    art.hidden = true;
                    status.textContent = 'The fruit soup word cloud could not be drawn.';
                    console.error(error);
                }
            }

            drawAtCurrentWidth();
            const observer = new ResizeObserver(drawAtCurrentWidth);
            observer.observe(figure);
        } catch (error) {
            status.textContent = 'The fruit soup word cloud could not be loaded.';
            console.error(error);
        }
    }

    document.querySelectorAll('.fruit-soup-explorer').forEach(loadCloud);
})();
