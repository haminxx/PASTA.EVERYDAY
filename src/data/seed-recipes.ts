import type { PastaRecipe } from "@/lib/types";

export const SEED_RECIPES: PastaRecipe[] = [
  {
    id: "pasta_carbonara",
    slug: "carbonara",
    name: "Spaghetti alla Carbonara",
    nameKo: "카르보나라",
    region: "Lazio, Italy",
    history:
      "Roman trattoria classic built from guanciale, pecorino, and eggs—no cream in the traditional line.",
    socialContext:
      "Weeknight comfort in Rome; debate over pancetta vs guanciale is practically a sport.",
    heroImage:
      "https://images.unsplash.com/photo-1612874741757-456c792f42b0?w=1200&q=80",
    youtubeVideoId: "8oV6wj9gQ0A",
    ingredients: [
      { id: "i1", name: "Spaghetti", nameKo: "스파게티", amount: "400g" },
      { id: "i2", name: "Guanciale", nameKo: "관치알레", amount: "150g" },
      { id: "i3", name: "Pecorino Romano", nameKo: "페코리노", amount: "100g" },
      { id: "i4", name: "Eggs", nameKo: "달걀", amount: "4" },
      { id: "i5", name: "Black pepper", nameKo: "후추", amount: "to taste" },
    ],
    steps: [
      {
        order: 1,
        title: "Render guanciale",
        titleKo: "관치알레 볶기",
        body: "Cut guanciale into strips. Render in a cold pan over medium heat until crisp.",
        imageUrl:
          "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800&q=80",
      },
      {
        order: 2,
        title: "Cook pasta",
        titleKo: "면 삶기",
        body: "Boil spaghetti in salted water until al dente. Reserve a cup of pasta water.",
        imageUrl:
          "https://images.unsplash.com/photo-1621996346565-e3dbc646d31a?w=800&q=80",
      },
      {
        order: 3,
        title: "Emulsify sauce",
        titleKo: "소스 만들기",
        body: "Off heat, toss pasta with guanciale fat, beaten eggs, pecorino, and pepper. Add pasta water to silk.",
        imageUrl:
          "https://images.unsplash.com/photo-1612874741757-456c792f42b0?w=800&q=80",
      },
    ],
  },
  {
    id: "pasta_cacio_pepe",
    slug: "cacio-e-pepe",
    name: "Cacio e Pepe",
    nameKo: "카초 에 페페",
    region: "Rome, Italy",
    history:
      "Shepherd’s pasta: pecorino and pepper emulsified with starchy pasta water.",
    socialContext:
      "A test of technique—Roman cooks judge you by the creaminess without cream.",
    heroImage:
      "https://images.unsplash.com/photo-1563379926898-05f4575a58d8?w=1200&q=80",
    youtubeVideoId: "v9vqyXmAu0k",
    ingredients: [
      { id: "i1", name: "Tonnarelli", nameKo: "통나렐리", amount: "400g" },
      { id: "i2", name: "Pecorino Romano", nameKo: "페코리노", amount: "200g" },
      { id: "i3", name: "Black pepper", nameKo: "후추", amount: "2 tbsp" },
    ],
    steps: [
      {
        order: 1,
        title: "Toast pepper",
        titleKo: "후추 토스트",
        body: "Toast coarsely ground pepper in a dry pan until fragrant.",
      },
      {
        order: 2,
        title: "Melt cheese",
        titleKo: "치즈 녹이기",
        body: "Grate pecorino finely. Loosen with small splashes of hot pasta water into a paste.",
      },
      {
        order: 3,
        title: "Finish",
        titleKo: "마무리",
        body: "Toss drained pasta vigorously with cheese paste and pepper, adding water to form a glossy coat.",
      },
    ],
  },
  {
    id: "pasta_amatriciana",
    slug: "amatriciana",
    name: "Bucatini all'Amatriciana",
    nameKo: "아마트리치아나",
    region: "Amatrice, Lazio",
    history:
      "Tomato entered the recipe in the 18th century; guanciale and pecorino stayed.",
    socialContext:
      "Comfort food across Italy; strict Amatriciana forbids onion and garlic.",
    heroImage:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&q=80",
    youtubeVideoId: "3AAdKl1UYZs",
    ingredients: [
      { id: "i1", name: "Bucatini", nameKo: "부카티니", amount: "400g" },
      { id: "i2", name: "Guanciale", nameKo: "관치알레", amount: "150g" },
      { id: "i3", name: "San Marzano tomatoes", nameKo: "산 마르자노 토마토", amount: "400g" },
      { id: "i4", name: "Pecorino", nameKo: "페코리노", amount: "80g" },
      { id: "i5", name: "Chili flake", nameKo: "고춧가루", amount: "pinch" },
    ],
    steps: [
      { order: 1, title: "Build base", body: "Render guanciale; add tomatoes and simmer 15 minutes." },
      { order: 2, title: "Cook pasta", body: "Boil bucatini until al dente." },
      { order: 3, title: "Combine", body: "Toss pasta in sauce; finish with pecorino." },
    ],
  },
  {
    id: "pasta_pesto",
    slug: "pesto-genovese",
    name: "Trofie al Pesto",
    nameKo: "페스토 트로피에",
    region: "Liguria, Italy",
    history:
      "Genoese basil pesto with mortar-ground pine nuts and Parmigiano-Reggiano.",
    socialContext:
      "Summer ligurian coast staple; potatoes and beans often join the bowl.",
    heroImage:
      "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1200&q=80",
    youtubeVideoId: "xOpz0DiM7Hk",
    ingredients: [
      { id: "i1", name: "Trofie", nameKo: "트로피에", amount: "400g" },
      { id: "i2", name: "Basil", nameKo: "바질", amount: "2 cups" },
      { id: "i3", name: "Pine nuts", nameKo: "잣", amount: "50g" },
      { id: "i4", name: "Parmesan", nameKo: "파마산", amount: "60g" },
      { id: "i5", name: "Olive oil", nameKo: "올리브 오일", amount: "100ml" },
    ],
    steps: [
      { order: 1, title: "Make pesto", body: "Blend basil, nuts, cheese, oil until vivid green." },
      { order: 2, title: "Cook trofie", body: "Boil until tender; save water." },
      { order: 3, title: "Dress", body: "Thin pesto with pasta water and toss." },
    ],
  },
  {
    id: "pasta_arrabbiata",
    slug: "penne-arrabbiata",
    name: "Penne all'Arrabbiata",
    nameKo: "아라비아타",
    region: "Rome, Italy",
    history: "Angry chili-garlic tomato sauce—quick Roman midnight pasta.",
    socialContext: "Student apartments and late kitchens; heat level is personal.",
    heroImage:
      "https://images.unsplash.com/photo-1525755662778-989d02616e84?w=1200&q=80",
    youtubeVideoId: "1IsA7LLQiHU",
    ingredients: [
      { id: "i1", name: "Penne", nameKo: "펜네", amount: "400g" },
      { id: "i2", name: "Crushed tomatoes", nameKo: "토마토", amount: "400g" },
      { id: "i3", name: "Garlic", nameKo: "마늘", amount: "4 cloves" },
      { id: "i4", name: "Red chili", nameKo: "고추", amount: "2" },
      { id: "i5", name: "Parsley", nameKo: "파슬리", amount: "handful" },
    ],
    steps: [
      { order: 1, title: "Sauté aromatics", body: "Garlic and chili in olive oil until golden." },
      { order: 2, title: "Simmer sauce", body: "Add tomatoes; cook 12 minutes." },
      { order: 3, title: "Toss", body: "Combine with penne and parsley." },
    ],
  },
];

export const DEFAULT_PANTRY: { id: string; name: string }[] = [
  { id: "pantry_oil", name: "Olive oil" },
  { id: "pantry_salt", name: "Sea salt" },
  { id: "pantry_pepper", name: "Black pepper" },
  { id: "pantry_garlic", name: "Garlic" },
  { id: "pantry_parm", name: "Parmesan" },
];