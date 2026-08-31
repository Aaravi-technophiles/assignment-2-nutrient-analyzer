const form = document.getElementById('nutrition-form');
// Loading, error, ar result er div gulo select kora holo
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error-message');
const resultsDiv = document.getElementById('results');

function parseNutrition(data) {
    if (!data.ingredients || !data.ingredients[0].parsed || data.ingredients[0].parsed.length === 0) {
        throw new Error("No parsed data found");
    }

    const parsedData = data.ingredients[0].parsed[0];
    const nutrients = parsedData.nutrients;

    return {
        name: parsedData.foodMatch || parsedData.food,
        quantity: parsedData.quantity,
        measure: parsedData.measure,
        weight: Math.round(parsedData.weight),
        calories: Math.round(nutrients['ENERC_KCAL'].quantity),
        protein: Math.round(nutrients['PROCNT'].quantity),
        carbs: Math.round(nutrients['CHOCDF'].quantity),
        fat: Math.round(nutrients['FAT'].quantity),
        fiber: nutrients['FIBTG'] ? Math.round(nutrients['FIBTG'].quantity) : 0
    };
}

// Notun Function: Screen-e Card toiri korar jonno
function renderCard(data) {
    resultsDiv.innerHTML = `
        <div class="result-card">
            <h2>${data.name} (x${data.quantity})</h2>
            <p><strong>Weight:</strong> ${data.weight}g</p>
            <p><strong>Calories:</strong> ${data.calories} kcal</p>
            <p><strong>Protein:</strong> ${data.protein}g</p>
            <p><strong>Carbs:</strong> ${data.carbs}g</p>
            <p><strong>Fat:</strong> ${data.fat}g</p>
            <p><strong>Fiber:</strong> ${data.fiber}g</p>
        </div>
    `;
}

form.addEventListener('submit', function(event) {
    event.preventDefault();

    // Notun search suru korar aage purono result ar error muche fela ebong Loading suru kora
    resultsDiv.innerHTML = '';
    errorDiv.classList.add('hidden');
    loadingDiv.classList.remove('hidden');

    const quantity = document.getElementById('quantity').value;
    const foodName = document.getElementById('food-name').value;
    const encodedIngredient = encodeURIComponent(quantity + ' ' + foodName);
    const url = `https://api.edamam.com/api/nutrition-data?nutrition-type=logging&ingr=${encodedIngredient}&app_id=${API_CONFIG.APP_ID}&app_key=${API_CONFIG.APP_KEY}`;

    fetch(url)
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            loadingDiv.classList.add('hidden'); // Data chole esle loading lukiye fela
            const cleanData = parseNutrition(data);
            renderCard(cleanData); // Data diye card toiri kora
        })
        .catch(function(error) {
            loadingDiv.classList.add('hidden'); // Error holeo loading lukiye fela
            errorDiv.textContent = "Error: Could not find data. Check your food name or API keys.";
            errorDiv.classList.remove('hidden'); // Error message dekhano
            console.error(error);
        });
});