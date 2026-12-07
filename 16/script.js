const game = {
    title: "Horizon",
    genre: "приключение",
    year: 2017,
    platform: "PS4",
    describe() {
        return `${this.title}: ${this.genre}, ${this.year} г., ${this.platform}`;
    }
};

document.getElementById("show-game").addEventListener("click", function () {
    const result = [
        `Точечная нотация: ${game.title}, ${game.genre}, ${game.year}, ${game.platform}`,
        `Скобочная нотация: ${game["title"]}, ${game["genre"]}, ${game["year"]}, ${game["platform"]}`
    ];
    console.log(...result);
    document.getElementById("game-result").textContent = result.join("\n");
});

document.getElementById("show-method").addEventListener("click", function () {
    document.getElementById("method-result").textContent = game.describe();
});

const gameInfo = { title: "Пример", studio: "Guerrilla Games" };

document.getElementById("check-property").addEventListener("click", function () {
    const result = [
        `"studio" in gameInfo: ${"studio" in gameInfo}`,
        `gameInfo.hasOwnProperty("studio"): ${gameInfo.hasOwnProperty("studio")}`
    ];
    delete gameInfo.studio;
    result.push(`После delete, "studio" in gameInfo: ${"studio" in gameInfo}`);
    result.push(`После delete, hasOwnProperty("studio"): ${gameInfo.hasOwnProperty("studio")}`);
    document.getElementById("property-result").textContent = result.join("\n");
});

const gameProperties = {
    title: game.title,
    genre: game.genre,
    year: game.year,
    platform: game.platform
};

document.getElementById("iterate-object").addEventListener("click", function () {
    const byForIn = [];
    for (const key in gameProperties) {
        if (Object.hasOwn(gameProperties, key)) {
            byForIn.push(`${key}: ${gameProperties[key]}`);
        }
    }
    document.getElementById("iteration-result").textContent = [
        `for...in:\n${byForIn.join("\n")}`,
        `Object.keys(): ${Object.keys(gameProperties).join(", ")}`,
        `Object.values(): ${Object.values(gameProperties).join(", ")}`,
        `Object.entries():\n${Object.entries(gameProperties).map(([key, value]) => `${key}: ${value}`).join("\n")}`
    ].join("\n\n");
});

const student = {
    name: "Дмитрий",
    course: {
        name: "ПССИП",
        group: {
            number: "ПЗТ-43",
            year: 2
        }
    }
};

document.getElementById("show-nested").addEventListener("click", function () {
    document.getElementById("nested-result").textContent = [
        `student.name: ${student.name}`,
        `student.course.name: ${student.course.name}`,
        `student.course.group.number: ${student.course.group.number}`,
        `student.course.group.year: ${student.course.group.year}`
    ].join("\n");
});

const movies = [
    { title: "Интерстеллар", director: "Кристофер Нолан", details: { year: 2014 } },
    { title: "Дюна", director: "Дени Вильнёв", details: { year: 2021 } }
];

const movieList = document.getElementById("movie-list");
const movieSearch = document.getElementById("movie-search");

function renderMovies() {
    const query = movieSearch.value.trim().toLocaleLowerCase("ru");
    const filteredMovies = movies.filter(function (movie) {
        return `${movie.title} ${movie.director} ${movie.details.year}`
            .toLocaleLowerCase("ru")
            .includes(query);
    });

    movieList.replaceChildren();
    document.getElementById("movie-count").textContent =
        `Найдено фильмов: ${filteredMovies.length}`;

    filteredMovies.forEach(function (movie) {
        const item = document.createElement("li");
        const text = document.createElement("span");
        text.textContent = `${movie.title}, ${movie.director}, ${movie.details.year}`;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Удалить";
        deleteButton.addEventListener("click", function () {
            movies.splice(movies.indexOf(movie), 1);
            renderMovies();
        });

        item.append(text, " ", deleteButton);
        movieList.appendChild(item);
    });
}

document.getElementById("movie-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    movies.push({
        title: formData.get("title").trim(),
        director: formData.get("director").trim(),
        details: { year: Number(formData.get("year")) }
    });
    event.currentTarget.reset();
    renderMovies();
});

movieSearch.addEventListener("input", renderMovies);
renderMovies();
