import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import prettier from "prettier";
/**
 *
 * Before running, initialize npm at console
 *
 * Create a json folder at root directory
 *
 * Currently only search at the 2023 data
 *
 * Only need to input Province name
 *
 * Not all municities and barangays counts are accurate on the data
 * double check at psa.gov.ph
 *
 *
 */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rl = readline.createInterface({ input, output });

let provinceName = await rl.question("Input Province Name: ");
// let municipalityName = await rl.question("Input Municipality Name: ");
rl.close();

// const municities = municipalityName.split(",");

const baseDir = path.join(__dirname, "2023/geojson");

const regRes = ["hires", "medres", "lowres"];
const provRes = ["hires", "medres", "lowres"];
const munRes = ["hires", "medres", "lowres"];
const brgyRes = ["hires", "medres", "lowres"];
let regResIndex = 0;
let provResIndex = 0;
let munResIndex = 0;
let brgyResIndex = 0;

// const regionPath = path.join(baseDir, `regions/${res[resIndex]}`);

const regionPath = path.join(baseDir, `regions/${regRes[regResIndex]}`);

const provPath = path.join(baseDir, `provdists/${provRes[provResIndex]}`);

const munPath = path.join(baseDir, `municities/${munRes[munResIndex]}`);

// const fileName = municipalityName.toLowerCase().trim().replaceAll(" ", "_");

function normalize(str) {
  return str
    .toLowerCase()
    .replace(/\b(city|of)\b/g, "") // remove noise words
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(" ");
}

function findProvince(dir, targetName) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    // console.log(fullPath);
    if (stat.isDirectory()) {
      const result = findProvince(fullPath, targetName);
      if (result) return result;
    } else if (file.endsWith(".json")) {
      const raw = fs.readFileSync(fullPath, "utf-8");
      const json = JSON.parse(raw);
      if (json.features) {
        for (const feature of json.features) {
          const name = feature?.properties?.adm2_en;

          if (!name) {
            console.log(`Province ${name} is not found.`);
            continue;
          }

          if (normalize(name) === normalize(targetName)) {
            console.log("Province Match at ", fullPath);
            // console.log(`Region Name: ${name} = Target Name: ${targetName}`);
            return feature;
          }
        }
      }
    }
  }
  return null;
}

function findMunicityFile(dir, regId) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const result = findMunicities(fullPath, regId);
      if (result) return result;
    } else if (file.endsWith(".json") && file.includes(regId)) {
      const raw = fs.readFileSync(fullPath);
      const json = JSON.parse(raw);
      // console.log("Math Here", fullPath);
      // console.log(json.features);
      return fullPath;
    }
  }
}

function extractMun(filePath) {
  const json = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  const municities = [];
  const features = json?.features ?? [];

  if (features) {
    features.forEach((feature) => {
      municities.push(feature);
    });
  }

  // console.log(json);
  return municities;
}

// function findMunicipality(dir, targetName) {
//   const files = fs.readdirSync(dir);

//   for (const file of files) {
//     const fullPath = path.join(dir, file);
//     const stat = fs.statSync(fullPath);

//     if (stat.isDirectory()) {
//       const result = findMunicipality(fullPath, targetName);
//       if (result) return result;
//     } else if (file.endsWith(".json")) {
//       const raw = fs.readFileSync(fullPath, "utf-8");
//       const json = JSON.parse(raw);

//       if (json.features) {
//         for (const feature of json.features) {
//           const name = feature?.properties?.adm3_en;

//           if (normalize(name) === normalize(targetName)) {
//             return feature;
//           }
//         }
//       }
//     }
//   }
//   return null;
// }

function findBarangayFile(dir, munId) {
  const files = fs.readdirSync(dir);
  // console.log(munId);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const result = findBarangayFile(fullPath, munId);
      if (result) return result;
    } else if (file.endsWith(".json") && file.includes(munId)) {
      return fullPath;
    }
  }
  return null;
}

function extractBrgys(filePath) {
  const json = JSON.parse(fs.readFileSync(filePath, "utf-8"));

  const brgys = [];

  const features = json?.features ?? [];

  if (features) {
    features.forEach((feature) => {
      brgys.push(feature);
    });
  }
  return brgys;
}

const province = findProvince(regionPath, provinceName);
console.log(`Province ID: ${province.id}`);
const provName = province?.properties?.adm2_en;
console.log(`Province Name: ${provName}`);
const municityFIle = findMunicityFile(provPath, province.id);

console.log(`Municities File: ${municityFIle}`);

const municities = extractMun(municityFIle);
console.log(`Number of Municities: ${municities.length}`);
for (const municity of municities) {
  const munName = municity?.properties?.adm3_en;
  const munId = municity?.id;

  const cleanName = munName.trim();
  const safeName = cleanName.toLowerCase().replaceAll(" ", "_");

  const outputDir = path.join(__dirname, "json", provName);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const output_file = path.join(outputDir, `${safeName}.json`);

  // console.log(munName, munId);

  let brgyFile = null;

  for (const i = 0; i < brgyRes.length; i++) {
    brgyFile = findBarangayFile(munPath, munId);
    if (brgyFile) {
      brgyResIndex = i;
      break;
    }
  }

  if (!brgyFile) {
    console.log(`${cleanName}: Barangay file not found`);
    continue;
  }

  const barangays = extractBrgys(brgyFile);

  const result = {
    type: "FeatureCollection",
    features: [municity, ...barangays],
  };

  const stringifyResult = JSON.stringify(result);

  const formattedResult = await prettier.format(stringifyResult, {
    parser: "json",
    tabWidth: 2,
  });

  fs.writeFileSync(output_file, formattedResult);
  console.log();
  console.log("-".repeat(50));
  console.log(`Municity Name: ${cleanName}`);
  console.log(`Municity ID: ${munId} `);
  console.log(`Number of Barangays: ${barangays.length}`);
  // for (const brgy of barangays) {
  //   console.log(`Barangay ID: ${brgy.id}`);
  // }
  console.log(`Using resolution: ${brgyRes[brgyResIndex]}`);
  console.log("-".repeat(50));

  //remove if production
  // break;
}

console.log(`Number of Municities: ${municities.length}`);
// if (municities) {
//   for (const municity of municities) {
//     const cleanName = municity.trim();
//     const safeName = cleanName.toLowerCase().replaceAll(" ", "_");

//     const output_file = path.join(__dirname, "json", `${safeName}.json`);

//     const municipality = findMunicipality(provPath, cleanName);

//     if (!municipality) {
//       console.log(`${cleanName}: Municipality not found`);
//       continue;
//     }

//     const munId = municipality.properties.adm3_psgc;

//     console.log("Municipality:", municipality.properties.adm3_en);
//     console.log("Municipality ID:", munId);

//     let brgyFile = null;
//     let brgyResIndex = 0;

//     for (let i = 0; i < brgyRes.length; i++) {
//       const currentPath = path.join(baseDir, `municities/${brgyRes[i]}`);
//       brgyFile = findBarangayFile(currentPath, munId);

//       if (brgyFile) {
//         brgyResIndex = i;
//         break;
//       }
//     }

//     if (!brgyFile) {
//       console.log(`${cleanName}: Barangay file not found`);
//       continue;
//     }

//     const barangays = extractBrgys(brgyFile);

//     const result = {
//       type: "FeatureCollection",
//       features: [municipality, ...barangays],
//     };

//     fs.writeFileSync(output_file, JSON.stringify(result, null, 2));
//     console.log();
//     console.log("-".repeat(30));
//     console.log(`${cleanName}: ${barangays.length} barangays`);
//     console.log(`Using resolution: ${brgyRes[brgyResIndex]}`);
//     console.log("-".repeat(30));
//   }
// } else {
//   console.log("Municities empty");
// }
