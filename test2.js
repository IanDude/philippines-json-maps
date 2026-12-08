import { writeFileSync } from "fs";

const rawData = `CAR	ABRA	2	BANGUED (Capital)	31
CAR	ABRA	1	BOLINEY	8
CAR	ABRA	1	BUCAY	21
CAR	ABRA	1	BUCLOC	4
CAR	ABRA	1	DAGUIOMAN	4
CAR	ABRA	2	DANGLAS	7
CAR	ABRA	2	DOLORES	15
CAR	ABRA	2	LA PAZ	12
CAR	ABRA	2	LACUB	6
CAR	ABRA	2	LAGANGILANG	17
CAR	ABRA	2	LAGAYAN	5
CAR	ABRA	1	LANGIDEN	6
CAR	ABRA	2	LICUAN-BAAY	11
CAR	ABRA	1	LUBA	8
CAR	ABRA	2	MALIBCONG	12
CAR	ABRA	1	MANABO	11
CAR	ABRA	1	PEÑARRUBIA	9
CAR	ABRA	1	PIDIGAN	15
CAR	ABRA	1	PILAR	19
CAR	ABRA	1	SALLAPADAN	9
CAR	ABRA	1	SAN ISIDRO	9
CAR	ABRA		SAN JUAN	19
CAR	ABRA	1	SAN QUINTIN	6
CAR	ABRA	2	TAYUM	11
CAR	ABRA	2	TINEG	10
CAR	ABRA	1	TUBO	10
CAR	ABRA	1	VILLAVICIOSA	8
CAR	APAYAO	1	CALANASAN	18
CAR	APAYAO	1	CONNER	21
CAR	APAYAO	2	FLORA	16
CAR	APAYAO	1	KABUGAO (Capital)	21
CAR	APAYAO	2	LUNA	22
CAR	APAYAO	2	PUDTOL	22
CAR	APAYAO	2	SANTA MARCELA	14
CAR	BENGUET	INDEPENDENT	BAGUIO CITY (Independent)	128
CAR	BENGUET	2	ATOK	8
CAR	BENGUET	2	BAKUN	7
CAR	BENGUET	1	BOKOD	10
CAR	BENGUET	1	BUGUIAS	14
CAR	BENGUET	2	ITOGON	9
CAR	BENGUET	1	KABAYAN	13
CAR	BENGUET	2	KAPANGAN	15
CAR	BENGUET	2	KIBUNGAN	7
CAR	BENGUET	2	LA TRINIDAD (Capital)	 
CAR	BENGUET	2	MANKAYAN	12
CAR	BENGUET	1	SABLAN	8
CAR	BENGUET	1	TUBA	13
CAR	BENGUET	2	TUBLAY	8
CAR	IFUGAO	2	AGUINALDO	16
CAR	IFUGAO	2	ALFONSO LISTA	20
CAR	IFUGAO	1	ASIPULO	10
CAR	IFUGAO	2	BANAUE	18
CAR	IFUGAO	1	HINGYON	12
CAR	IFUGAO	2	HUNGDUAN	9
CAR	IFUGAO	1	KIANGAN	14
CAR	IFUGAO	1	LAGAWE (Capital)	20
CAR	IFUGAO	1	LAMUT	18
CAR	IFUGAO	2	MAYOYAO	27
CAR	IFUGAO	1	TINOC	11
CAR	KALINGA	2	TABUK CITY (Capital)	42
CAR	KALINGA	1	BALBALAN	14
CAR	KALINGA	1	LUBUAGAN	9
CAR	KALINGA	1	PASIL	14
CAR	KALINGA	1	PINUKPUK	23
CAR	KALINGA	2	RIZAL	14
CAR	KALINGA	2	TANUDAN	16
CAR	KALINGA	1	TINGLAYAN	20
CAR	MOUNTAIN PROVINCE	1	BONTOC (Capital)	16
CAR	MOUNTAIN PROVINCE	1	BARLIG	11
CAR	MOUNTAIN PROVINCE	2	BAUKO	22
CAR	MOUNTAIN PROVINCE	2	BESAO	14
CAR	MOUNTAIN PROVINCE	1	Sabangan
	15
CAR	MOUNTAIN PROVINCE	1	Natonin	11
CAR	MOUNTAIN PROVINCE	1	SADANGA	8
CAR	MOUNTAIN PROVINCE	2	SAGADA	19
CAR	MOUNTAIN PROVINCE	2	TADIAN	19
CAR	MOUNTAIN PROVINCE	1	PARACELIS	9`;

function generateFile(input) {
  const lines = input.trim().split("\n");
  const regionLabel = lines[0].split(/\t/)[0].toLowerCase().replace(/\s+/g, "_");

  const provinces = [];
  const provincialGroups = {}; // To store municipalities by province name
  const provinceMap = {}; // Name to ID mapping

  let provinceCounter = 0;
  let municipalityCounter = 0;

  lines.forEach((line) => {
    const [reg, prov, dist, name, brgy] = line.split(/\t| {2,}/);
    const pName = prov.trim().toLowerCase();

    if (provinceMap[pName] === undefined) {
      provinceMap[pName] = provinceCounter;
      provinces.push({ id: provinceCounter, name: pName });
      provincialGroups[pName] = [];
      provinceCounter++;
    }

    provincialGroups[pName].push({
      id: municipalityCounter++,
      provinceId: provinceMap[pName],
      districtId: isNaN(dist) ? `"${dist.toLowerCase()}"` : parseInt(dist),
      name: name.trim().toLowerCase(),
      noOfBrgy: parseInt(brgy),
    });
  });

  // START STRING BUILDING
  let output = `const data = {\n  region: "${regionLabel}",\n  provinces: [\n`;

  // Format Provinces
  provinces.forEach((p) => {
    output += `    { id: ${p.id}, name: "${p.name}" },\n`;
  });
  output += `  ],\n  municipalities: [\n`;

  // Format Municipalities with grouping comments
  provinces.forEach((p) => {
    output += `    // ${p.name.toUpperCase()} (provinceId: ${p.id})\n`;
    provincialGroups[p.name].forEach((m) => {
      output += `    { id: ${m.id}, provinceId: ${m.provinceId}, districtId: ${m.districtId}, name: "${m.name}", noOfBrgy: ${m.noOfBrgy} },\n`;
    });
    output += `\n`;
  });

  output += `  ],\n};\n\nmodule.exports = data;`;

  writeFileSync(`${regionLabel}.js`, output);
  console.log(`Generated: ${regionLabel}.js`);
}

generateFile(rawData);
