import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import prettier from "prettier";
import inquirer from "inquirer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function inquirerPrompt(type = "select", name = "prompt", message = "Question", choices = null) {
  const answer = await inquirer.prompt({
    type,
    name,
    message,
    choices,
  });
  return answer;
}

function normalize(str) {
  if (typeof str !== "string") return "";

  return str
    .toLowerCase()
    .replace(/\b(city|of)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const scopeChoices = ["Region", "Province", "Municipality"];

// const selectScope = await inquirer.prompt([
//   {
//     type: "select",
//     name: "year",
//     message: "Select a search scope: ",
//     choices: scopeChoices,
//   },
// ]);

const { year } = await inquirerPrompt("select", "year", "Pick a Year:", ["2011", "2019", "2023"]);

const baseDir = path.join(__dirname, `${year}/geojson`);

console.log(baseDir);

const { scope } = await inquirerPrompt("select", "scope", "Pick a scope:", [
  "By Region",
  "By Province",
  "By Municipality",
]);

console.log(`Year selected: ${year}`);
switch (scope) {
  case "By Region":
    await lookUpByRegion(year);
    break;
  case "By Province":
    await lookUpByProvince(year);
    break;
  case "By Municipality":
    await lookUpByMunicipality(year);
    break;
  default:
    console.log("What the Heck?!");
    break;
}

async function lookUpByRegion(year) {
  switch (year) {
    case "2023":
      // const dir = path.join(baseDir, "/country/hires");
      const { regionName } = await inquirerPrompt("input", "regionName", "Input region name: ");
      console.log();
      console.log("-".repeat(50));

      const region = searchByRegion(regionName);
      // console.log(region);
      const provFilePath = findProvFile(baseDir, region.adm1_psgc);
      // console.log(provFilePath);
      const provinces = extractProv(provFilePath);
      for (const province of provinces) {
        const provinceName = province?.adm2_en;
        console.log(`Province Name: ${provinceName}`);
        const muniID = province.adm2_psgc;
        const muniFilePaths = findMuniFiles(muniID);
        // console.log(`Municity File Path: ${muniFilePath}`);
        for (const muniFilePath of muniFilePaths) {
          const municities = extractMuni(muniFilePath);
          console.log(`Number of Municities: ${municities.length}`);
          // console.log(municities);
          const outputDir = path.join(__dirname, "json", regionName, provinceName);

          for (const municity of municities) {
            const municityName = municity?.properties?.adm3_en;
            const municityID = municity?.id;
            const cleanName = municityName.trim();
            const safeName = cleanName.toLowerCase().replaceAll(" ", "_");
            console.log(`Municity Name: ${cleanName}`);
            console.log(`Municity ID: ${municityID}`);
            console.log();
            if (!fs.existsSync(outputDir)) {
              fs.mkdirSync(outputDir, { recursive: true });
            }

            const outputFile = path.join(outputDir, `${safeName}.json`);
            const brgyDir = path.join(baseDir, "/municities/hires");
            const brgyFile = findBarangayFile(brgyDir, municityID);
            if (!brgyFile) {
              console.log(`${cleanName}: Barangay file not found.`);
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

            fs.writeFileSync(outputFile, formattedResult);

            console.log(`Number of Barangays: ${barangays.length}`);
            console.log("-".repeat(50));
            console.log();
          }
        }
      }
      break;

    default:
      break;
  }
}

function searchByRegion(regionName) {
  const dir = path.join(baseDir, "/country/hires");
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const result = searchByRegion(fullPath, regionName);
      if (result) return result;
    } else if (file.endsWith(".json")) {
      const raw = fs.readFileSync(fullPath, "utf-8");
      const json = JSON.parse(raw);

      const features = json.features;

      if (features) {
        for (const feature of features) {
          const name = feature?.properties?.adm1_en;
          const regionID = feature?.id;

          if (!name) {
            console.log(`Region ${name} is not found`);
            continue;
          }

          if (normalize(name).includes(normalize(regionName))) {
            // console.log(`Region found at ${fullPath}`);
            return feature?.properties;
          }
        }
      }
    }
  }
  return null;
}

function findProvFile(dir, regionID) {
  const provPath = path.join(dir, "regions/hires");
  const files = fs.readdirSync(provPath);

  for (const file of files) {
    const fullPath = path.join(provPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const result = findProvFile(fullPath, regionID);
      if (result) return result;
    } else if (file.endsWith(".json") && file.includes(regionID)) {
      return fullPath;
    }
  }
  return null;
}

function extractProv(provPath) {
  const raw = fs.readFileSync(provPath, "utf-8");
  const json = JSON.parse(raw);

  const provinces = [];

  const features = json?.features ?? [];

  if (features) {
    for (const feature of features) {
      provinces.push(feature?.properties);
    }
  }
  return provinces;
}

function findMuniFiles(provID) {
  const muniDir = path.join(baseDir, "/provdists/hires");
  const files = fs.readdirSync(muniDir);

  const muniPaths = [];

  for (const file of files) {
    const fullPath = path.join(muniDir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const result = findMuniFiles(provID);
      if (result) return result;
    } else if (file.endsWith(".json") && file.includes(provID)) {
      // console.log(fullPath);
      muniPaths.push(fullPath);
    }
  }
  return muniPaths;
}

function extractMuni(muniPath) {
  console.log(muniPath);
  const raw = fs.readFileSync(muniPath, "utf-8");
  const json = JSON.parse(raw);
  const features = json?.features ?? [];
  const municities = [];

  if (features) {
    for (const feature of features) {
      municities.push(feature);
    }
  }
  return municities;
}

function findBarangayFile(dir, munID) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      const result = findBarangayFile(fullPath, munID);
      if (result) return result;
    } else if (file.endsWith(".json") && file.includes(munID)) {
      return fullPath;
    }
  }
  return null;
}

function extractBrgys(brgyPath) {
  const raw = fs.readFileSync(brgyPath, "utf-8");
  const json = JSON.parse(raw);
  const features = json?.features;

  const brgys = [];

  if (features) {
    for (const feature of features) {
      brgys.push(feature);
    }
  }
  return brgys;
}

function searchMunicipalities(muniName) {
  const muniDir = path.join(baseDir, "/provdists/hires");
  const files = fs.readdirSync(muniDir);

  const matches = [];

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(muniDir, file);
    const raw = fs.readFileSync(fullPath, "utf-8");
    const json = JSON.parse(raw);

    const features = json?.features ?? [];

    for (const feature of features) {
      const name = feature?.properties?.adm3_en;

      if (!name) continue;

      if (normalize(name).includes(normalize(muniName))) {
        matches.push({
          name,
          provinceID: feature?.properties?.adm2_psgc,
          regionID: feature?.properties?.adm1_psgc,
          id: feature?.id,
          feature,
        });
      }
    }
  }

  return matches;
}

async function lookUpByMunicipality(year) {
  if (year !== "2023") return;

  const { muniName } = await inquirerPrompt("input", "muniName", "Input municipality name:");

  const matches = searchMunicipalities(muniName);

  if (matches.length === 0) {
    console.log("No matches found.");
    return;
  }

  let selected;

  // 🔥 If multiple matches → let user choose
  if (matches.length > 1) {
    const choices = matches.map((m, index) => {
      const provinceName = getProvinceName(m.provinceID);
      const regionName = getRegionName(m.regionID);

      return {
        name: `${m.name} (${provinceName}, ${regionName})`,
        value: index,
      };
    });

    const { picked } = await inquirerPrompt("select", "picked", "Multiple matches found. Select one:", choices);

    selected = matches[picked];
  } else {
    selected = matches[0];
  }

  const municity = selected.feature;
  const municityID = selected.id;
  const municityName = selected.name;

  console.log(`\nSelected: ${municityName}`);
  console.log(`Province: ${selected.province}`);
  console.log(`Region: ${selected.region}`);

  // 🔍 fetch barangays
  const brgyDir = path.join(baseDir, "/municities/hires");
  const brgyFile = findBarangayFile(brgyDir, municityID);

  if (!brgyFile) {
    console.log("Barangay file not found.");
    return;
  }

  const barangays = extractBrgys(brgyFile);

  const resultGeoJSON = {
    type: "FeatureCollection",
    features: [municity, ...barangays],
  };

  const formatted = await prettier.format(JSON.stringify(resultGeoJSON), { parser: "json", tabWidth: 2 });

  const safeName = municityName.toLowerCase().replaceAll(" ", "_");
  const outputDir = path.join(__dirname, "json", "municipalities");

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputFile = path.join(outputDir, `${safeName}.json`);
  fs.writeFileSync(outputFile, formatted);

  console.log(`Saved to ${outputFile}`);
}

function getProvinceName(provID) {
  const dir = path.join(baseDir, "regions/hires");
  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(dir, file);
    const json = JSON.parse(fs.readFileSync(fullPath, "utf-8"));

    const features = json?.features ?? [];

    for (const feature of features) {
      const props = feature?.properties;

      if (props?.adm2_psgc === provID) {
        return props?.adm2_en;
      }
    }
  }

  return "Unknown Province";
}

function getRegionName(regionID) {
  const dir = path.join(baseDir, "/country/hires");
  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(dir, file);
    const json = JSON.parse(fs.readFileSync(fullPath, "utf-8"));

    const features = json?.features ?? [];

    for (const feature of features) {
      if (feature?.properties?.adm1_psgc === regionID) {
        return feature?.properties?.adm1_en;
      }
    }
  }

  return "Unknown Region";
}

function searchProvinces(provName) {
  const dir = path.join(baseDir, "regions/hires");
  const files = fs.readdirSync(dir);

  const matches = [];

  for (const file of files) {
    if (!file.endsWith(".json")) continue;

    const fullPath = path.join(dir, file);
    const json = JSON.parse(fs.readFileSync(fullPath, "utf-8"));

    const features = json?.features ?? [];

    for (const feature of features) {
      const name = feature?.properties?.adm2_en;

      if (!name) continue;

      if (normalize(name).includes(normalize(provName))) {
        matches.push({
          name,
          provinceID: feature?.properties?.adm2_psgc,
          regionID: feature?.properties?.adm1_psgc,
          feature,
        });
      }
    }
  }

  return matches;
}

async function lookUpByProvince(year) {
  if (year !== "2023") return;

  const { provName } = await inquirerPrompt("input", "provName", "Input province name:");

  const matches = searchProvinces(provName);

  if (matches.length === 0) {
    console.log("No matches found.");
    return;
  }

  let selected;

  if (matches.length > 1) {
    const choices = matches.map((m, index) => {
      const regionName = getRegionName(m.regionID);

      return {
        name: `${m.name} (${regionName})`,
        value: index,
      };
    });

    const { picked } = await inquirerPrompt("select", "picked", "Multiple matches found. Select one:", choices);
    selected = matches[picked];
  } else {
    selected = matches[0];
  }

  const provinceID = selected.provinceID;
  const provinceName = selected.name;

  console.log(`\nSelected Province: ${provinceName}`);

  // 🔍 get municipalities
  const muniFiles = findMuniFiles(provinceID);

  const allMunicipalities = [];

  for (const file of muniFiles) {
    const munis = extractMuni(file);
    allMunicipalities.push(...munis);
  }

  console.log(`Total Municipalities: ${allMunicipalities.length}`);
  const outputDir = path.join(__dirname, "json", "provinces", provinceName);

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  for (const municity of allMunicipalities) {
    const name = municity?.properties?.adm3_en;
    const id = municity?.id;

    const safeName = name.toLowerCase().replaceAll(" ", "_");

    const brgyDir = path.join(baseDir, "municities/hires");
    const brgyFile = findBarangayFile(brgyDir, id);

    if (!brgyFile) continue;

    const barangays = extractBrgys(brgyFile);

    const result = {
      type: "FeatureCollection",
      features: [municity, ...barangays],
    };

    const formatted = await prettier.format(JSON.stringify(result), {
      parser: "json",
      tabWidth: 2,
    });

    fs.writeFileSync(path.join(outputDir, `${safeName}.json`), formatted);
  }

  console.log(`Saved province data to ${outputDir}`);
}
