const data = {
  region: "region_12",
  provinces: [
    { id: 0, name: "cotabato" },
    { id: 1, name: "sarangani" },
    { id: 2, name: "south cotabato" },
    { id: 3, name: "general santos city" },
    { id: 4, name: "sultan kudarat" },
  ],
  municipalities: [
    // COTABATO (provinceId: 0)
    { id: 0, provinceId: 0, districtId: 1, name: "alamada", noOfBrgy: 17 },
    { id: 1, provinceId: 0, districtId: 1, name: "aleosan", noOfBrgy: 19 },
    { id: 2, provinceId: 0, districtId: 1, name: "libungan", noOfBrgy: 19 },
    { id: 3, provinceId: 0, districtId: 1, name: "midsayap", noOfBrgy: 57 },
    { id: 4, provinceId: 0, districtId: 1, name: "pigcawayan", noOfBrgy: 28 },
    { id: 5, provinceId: 0, districtId: 1, name: "pikit", noOfBrgy: 42 },
    { id: 6, provinceId: 0, districtId: 2, name: "antipas", noOfBrgy: 13 },
    { id: 7, provinceId: 0, districtId: 2, name: "arakan", noOfBrgy: 28 },
    { id: 8, provinceId: 0, districtId: 2, name: "kidapawan city", noOfBrgy: 40 },
    { id: 9, provinceId: 0, districtId: 2, name: "magpet", noOfBrgy: 32 },
    { id: 10, provinceId: 0, districtId: 2, name: "makilala", noOfBrgy: 38 },
    { id: 11, provinceId: 0, districtId: 2, name: "president roxas", noOfBrgy: 25 },
    { id: 12, provinceId: 0, districtId: 3, name: "banisilan", noOfBrgy: 20 },
    { id: 13, provinceId: 0, districtId: 3, name: "carmen", noOfBrgy: 28 },
    { id: 14, provinceId: 0, districtId: 3, name: "kabacan", noOfBrgy: 24 },
    { id: 15, provinceId: 0, districtId: 3, name: "m'lang", noOfBrgy: 37 },
    { id: 16, provinceId: 0, districtId: 3, name: "matalam", noOfBrgy: 34 },
    { id: 17, provinceId: 0, districtId: 3, name: "tulunan", noOfBrgy: 29 },

    // SARANGANI (provinceId: 1)
    { id: 18, provinceId: 1, districtId: "lone", name: "alabel", noOfBrgy: 13 },
    { id: 19, provinceId: 1, districtId: "lone", name: "glan", noOfBrgy: 31 },
    { id: 20, provinceId: 1, districtId: "lone", name: "kiamba", noOfBrgy: 19 },
    { id: 21, provinceId: 1, districtId: "lone", name: "maasim", noOfBrgy: 16 },
    { id: 22, provinceId: 1, districtId: "lone", name: "maitum", noOfBrgy: 19 },
    { id: 23, provinceId: 1, districtId: "lone", name: "malapatan", noOfBrgy: 12 },
    { id: 24, provinceId: 1, districtId: "lone", name: "malungon", noOfBrgy: 31 },

    // SOUTH COTABATO (provinceId: 2)
    { id: 25, provinceId: 2, districtId: 1, name: "polomolok", noOfBrgy: 23 },
    { id: 26, provinceId: 2, districtId: 1, name: "tampakan", noOfBrgy: 14 },
    { id: 27, provinceId: 2, districtId: 1, name: "tupi", noOfBrgy: 15 },
    { id: 28, provinceId: 2, districtId: 2, name: "banga", noOfBrgy: 22 },
    { id: 29, provinceId: 2, districtId: 2, name: "koronadal city", noOfBrgy: 27 },
    { id: 30, provinceId: 2, districtId: 2, name: "lake sebu", noOfBrgy: 19 },
    { id: 31, provinceId: 2, districtId: 2, name: "norala", noOfBrgy: 14 },
    { id: 32, provinceId: 2, districtId: 2, name: "santo niño", noOfBrgy: 10 },
    { id: 33, provinceId: 2, districtId: 2, name: "surallah", noOfBrgy: 17 },
    { id: 34, provinceId: 2, districtId: 2, name: "t'boli", noOfBrgy: 25 },
    { id: 35, provinceId: 2, districtId: 2, name: "tantangan", noOfBrgy: 13 },

    // GENERAL SANTOS CITY (provinceId: 3)
    { id: 36, provinceId: 3, districtId: "lone", name: "general santos city", noOfBrgy: 26 },

    // SULTAN KUDARAT (provinceId: 4)
    { id: 37, provinceId: 4, districtId: 1, name: "columbio", noOfBrgy: 16 },
    { id: 38, provinceId: 4, districtId: 1, name: "isulan", noOfBrgy: 17 },
    { id: 39, provinceId: 4, districtId: 1, name: "lambayong", noOfBrgy: 26 },
    { id: 40, provinceId: 4, districtId: 1, name: "lutayan", noOfBrgy: 11 },
    { id: 41, provinceId: 4, districtId: 1, name: "president quirino", noOfBrgy: 19 },
    { id: 42, provinceId: 4, districtId: 1, name: "tacurong city", noOfBrgy: 20 },
    { id: 43, provinceId: 4, districtId: 2, name: "bagumbayan", noOfBrgy: 19 },
    { id: 44, provinceId: 4, districtId: 2, name: "esperanza", noOfBrgy: 19 },
    { id: 45, provinceId: 4, districtId: 2, name: "kalamansig", noOfBrgy: 15 },
    { id: 46, provinceId: 4, districtId: 2, name: "lebak", noOfBrgy: 27 },
    { id: 47, provinceId: 4, districtId: 2, name: "palimbang", noOfBrgy: 40 },
    { id: 48, provinceId: 4, districtId: 2, name: "sen. ninoy aquino", noOfBrgy: 20 },

  ],
};

module.exports = data;