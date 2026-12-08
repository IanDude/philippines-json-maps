const data = {
  region: "region_11",
  provinces: [
    { id: 0, name: "davao de oro" },
    { id: 1, name: "davao del norte" },
    { id: 2, name: "davao del sur" },
    { id: 3, name: "davao city" },
    { id: 4, name: "davao occidental" },
    { id: 5, name: "davao oriental" },
  ],
  municipalities: [
    // DAVAO DE ORO (provinceId: 0)
    { id: 0, provinceId: 0, districtId: 1, name: "compostela", noOfBrgy: 16 },
    { id: 1, provinceId: 0, districtId: 2, name: "laak", noOfBrgy: 40 },
    { id: 2, provinceId: 0, districtId: 2, name: "mabini", noOfBrgy: 11 },
    { id: 3, provinceId: 0, districtId: 2, name: "maco", noOfBrgy: 37 },
    { id: 4, provinceId: 0, districtId: 1, name: "maragusan", noOfBrgy: 24 },
    { id: 5, provinceId: 0, districtId: 2, name: "mawab", noOfBrgy: 11 },
    { id: 6, provinceId: 0, districtId: 1, name: "monkayo", noOfBrgy: 21 },
    { id: 7, provinceId: 0, districtId: 1, name: "montevista", noOfBrgy: 20 },
    { id: 8, provinceId: 0, districtId: 2, name: "nabunturan", noOfBrgy: 28 },
    { id: 9, provinceId: 0, districtId: 1, name: "new bataan", noOfBrgy: 16 },
    { id: 10, provinceId: 0, districtId: 2, name: "pantukan", noOfBrgy: 13 },

    // DAVAO DEL NORTE (provinceId: 1)
    { id: 11, provinceId: 1, districtId: 1, name: "asuncion", noOfBrgy: 20 },
    { id: 12, provinceId: 1, districtId: 2, name: "braulio e. dujali", noOfBrgy: 5 },
    { id: 13, provinceId: 1, districtId: 2, name: "carmen", noOfBrgy: 20 },
    { id: 14, provinceId: 1, districtId: 1, name: "kapalong", noOfBrgy: 14 },
    { id: 15, provinceId: 1, districtId: 1, name: "new corella", noOfBrgy: 20 },
    { id: 16, provinceId: 1, districtId: 2, name: "panabo city", noOfBrgy: 40 },
    { id: 17, provinceId: 1, districtId: 2, name: "samal city", noOfBrgy: 46 },
    { id: 18, provinceId: 1, districtId: 1, name: "san isidro (sawata)", noOfBrgy: 13 },
    { id: 19, provinceId: 1, districtId: 2, name: "santo tomas", noOfBrgy: 19 },
    { id: 20, provinceId: 1, districtId: 1, name: "tagum city", noOfBrgy: 23 },
    { id: 21, provinceId: 1, districtId: 1, name: "talaingod", noOfBrgy: 3 },

    // DAVAO DEL SUR (provinceId: 2)
    { id: 22, provinceId: 2, districtId: "lone", name: "bansalan", noOfBrgy: 25 },
    { id: 23, provinceId: 2, districtId: "lone", name: "digos city", noOfBrgy: 26 },
    { id: 24, provinceId: 2, districtId: "lone", name: "hagonoy", noOfBrgy: 21 },
    { id: 25, provinceId: 2, districtId: "lone", name: "kiblawan", noOfBrgy: 30 },
    { id: 26, provinceId: 2, districtId: "lone", name: "magsaysay", noOfBrgy: 22 },
    { id: 27, provinceId: 2, districtId: "lone", name: "malalag", noOfBrgy: 15 },
    { id: 28, provinceId: 2, districtId: "lone", name: "matanao", noOfBrgy: 33 },
    { id: 29, provinceId: 2, districtId: "lone", name: "padada", noOfBrgy: 17 },
    { id: 30, provinceId: 2, districtId: "lone", name: "santa cruz", noOfBrgy: 18 },
    { id: 31, provinceId: 2, districtId: "lone", name: "sulop", noOfBrgy: 25 },

    // DAVAO CITY (provinceId: 3)
    { id: 32, provinceId: 3, districtId: "lone", name: "davao city", noOfBrgy: 182 },

    // DAVAO OCCIDENTAL (provinceId: 4)
    { id: 33, provinceId: 4, districtId: "lone", name: "don marcelino", noOfBrgy: 15 },
    { id: 34, provinceId: 4, districtId: "lone", name: "jose abad santos", noOfBrgy: 26 },
    { id: 35, provinceId: 4, districtId: "lone", name: "malita", noOfBrgy: 30 },
    { id: 36, provinceId: 4, districtId: "lone", name: "santa maria", noOfBrgy: 22 },
    { id: 37, provinceId: 4, districtId: "lone", name: "sarangani", noOfBrgy: 12 },

    // DAVAO ORIENTAL (provinceId: 5)
    { id: 38, provinceId: 5, districtId: 1, name: "baganga", noOfBrgy: 18 },
    { id: 39, provinceId: 5, districtId: 1, name: "boston", noOfBrgy: 8 },
    { id: 40, provinceId: 5, districtId: 1, name: "caraga", noOfBrgy: 17 },
    { id: 41, provinceId: 5, districtId: 1, name: "cateel", noOfBrgy: 16 },
    { id: 42, provinceId: 5, districtId: 1, name: "manay", noOfBrgy: 17 },
    { id: 43, provinceId: 5, districtId: 1, name: "tarragona", noOfBrgy: 10 },
    { id: 44, provinceId: 5, districtId: 2, name: "banaybanay", noOfBrgy: 14 },
    { id: 45, provinceId: 5, districtId: 2, name: "governor generoso", noOfBrgy: 20 },
    { id: 46, provinceId: 5, districtId: 2, name: "lupon", noOfBrgy: 21 },
    { id: 47, provinceId: 5, districtId: 2, name: "mati city", noOfBrgy: 26 },
    { id: 48, provinceId: 5, districtId: 2, name: "san isidro", noOfBrgy: 16 },

  ],
};

module.exports = data;