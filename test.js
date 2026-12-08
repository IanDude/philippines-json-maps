// import readline from "node:readline/promises";
// import { stdin as input, stdout as output } from "node:process";

// const municities = "  Mapandan    ,     Santa Barbara  ";

// const municitiesArray = municities.trim().toLowerCase().split(",");

// for (const municity of municitiesArray) {
//   console.log(municity.trim());
// }

// const mun = "City of Urdaneta";
// const target = "urdaneta city";

// function normalize(str) {
//   return str
//     .toLowerCase()
//     .replace(/\b(city|of)\b/g, "") // remove noise words
//     .split(/\s+/)
//     .filter(Boolean)
//     .sort()
//     .join(" ");
// }

// const include = normalize(mun) === normalize(target);

// console.log(include); // true
// // console.log("-".repeat(20)); // true
// console.log();
// console.log("-".repeat(30));
// console.log(`: barangays`);
// console.log(`Using resolution:`);
// console.log("-".repeat(30));

import inquirer from "inquirer";

const regions = ["CAR", "REGION_1", "REGION_2", "REGION_3", "REGION_4_A", "REGION_4_B", "REGION_5"];

const answers = await inquirer.prompt([
  {
    type: "input",
    name: "regions",
    message: "Input:",
    choices: null,
  },
]);

console.log(answers);
