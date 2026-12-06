import type { Category } from "./schemas";

/**
 * Sorts a pantry item into an aisle from its name, so the cook never has to pick one.
 * Matches whole words, longest phrases first, and covers common Indian names (jeera, dahi, atta).
 */
const WORDS: Record<Exclude<Category, "other">, string[]> = {
  spices: [
    "garam masala", "chaat masala", "sambar powder", "rasam powder", "pav bhaji masala", "kitchen king",
    "coriander powder", "cumin powder", "chili powder", "chilli powder", "red chili", "red chilli", "kashmiri chili",
    "turmeric", "haldi", "cumin", "jeera", "mustard seeds", "rai", "fenugreek", "methi seeds", "kasuri methi",
    "hing", "asafoetida", "cardamom", "elaichi", "clove", "cloves", "laung", "cinnamon", "dalchini", "bay leaf",
    "tej patta", "black pepper", "pepper", "peppercorn", "saffron", "kesar", "fennel", "saunf", "ajwain",
    "carom", "nutmeg", "mace", "star anise", "curry leaves", "kari patta", "oregano", "thyme", "basil", "rosemary",
    "paprika", "chili flakes", "chilli flakes", "salt", "black salt", "kala namak", "amchur", "masala", "spice",
    "sesame", "til", "poppy seeds", "khus khus", "nigella", "kalonji", "dried red chili",
  ],
  vegetables: [
    "onion", "pyaz", "tomato", "tamatar", "potato", "aloo", "garlic", "lehsun", "ginger", "adrak", "green chili",
    "green chilli", "chili", "chilli", "mirchi", "capsicum", "bell pepper", "carrot", "gajar", "cabbage", "cauliflower",
    "gobi", "broccoli", "spinach", "palak", "methi", "fenugreek leaves", "coriander", "cilantro", "dhania", "mint",
    "pudina", "peas", "matar", "beans", "french beans", "okra", "bhindi", "brinjal", "eggplant", "baingan", "bottle gourd",
    "lauki", "ridge gourd", "bitter gourd", "karela", "pumpkin", "cucumber", "radish", "mooli", "beetroot", "beet",
    "sweet potato", "corn", "sweetcorn", "mushroom", "zucchini", "lettuce", "celery", "spring onion", "scallion",
    "leek", "drumstick", "yam", "colocasia", "arbi", "raw banana", "kale", "shallot", "jalapeno", "lemongrass",
  ],
  fruits: [
    "lemon", "lime", "nimbu", "banana", "apple", "mango", "aam", "orange", "grape", "grapes", "pineapple", "papaya",
    "pomegranate", "anar", "watermelon", "melon", "strawberry", "blueberry", "berries", "kiwi", "pear", "guava",
    "coconut", "nariyal", "dates", "khajur", "raisin", "raisins", "kishmish", "avocado", "tamarind", "imli", "fig",
    "anjeer", "cherry", "peach", "plum", "apricot", "jackfruit", "chikoo",
  ],
  dairy: [
    "milk", "doodh", "curd", "dahi", "yogurt", "yoghurt", "paneer", "cheese", "butter", "makhan", "ghee", "cream",
    "malai", "khoya", "mawa", "buttermilk", "chaas", "condensed milk", "mozzarella", "cheddar", "parmesan",
    "cottage cheese", "sour cream", "hung curd",
  ],
  protein: [
    "chicken", "mutton", "lamb", "goat", "beef", "pork", "fish", "prawn", "prawns", "shrimp", "crab", "egg", "eggs",
    "anda", "tofu", "soya chunks", "soy chunks", "tempeh", "keema", "sausage", "bacon", "ham", "turkey", "salmon",
    "tuna", "seitan",
  ],
  grains: [
    "rice", "chawal", "basmati", "atta", "wheat", "flour", "maida", "besan", "gram flour", "rava", "sooji", "semolina",
    "poha", "oats", "quinoa", "millet", "ragi", "bajra", "jowar", "barley", "bread", "pav", "roti", "chapati", "naan",
    "pasta", "noodles", "spaghetti", "macaroni", "vermicelli", "sevai", "dal", "daal", "toor", "arhar", "moong",
    "masoor", "urad", "chana", "chickpea", "chickpeas", "kabuli chana", "rajma", "kidney beans", "lentil", "lentils",
    "lobia", "black eyed peas", "cornflour", "corn flour", "cornstarch", "sabudana", "tapioca", "murmura",
    "puffed rice", "idli rava", "cereal", "muesli", "tortilla", "couscous",
  ],
  sauces: [
    "soy sauce", "ketchup", "tomato sauce", "chili sauce", "chilli sauce", "schezwan", "vinegar", "mayonnaise", "mayo",
    "mustard sauce", "hot sauce", "sriracha", "pesto", "salsa", "honey", "jaggery", "gur", "sugar", "oil",
    "mustard oil", "coconut oil", "olive oil", "pickle", "achar", "chutney", "jam", "peanut butter", "tahini",
    "tomato puree", "tomato paste", "ginger garlic paste", "stock", "broth", "bouillon", "maple syrup", "syrup",
  ],
};

// Longest phrases first so "coriander powder" beats "coriander" and "green chili" beats "chili".
const ENTRIES = (Object.entries(WORDS) as [Category, string[]][])
  .flatMap(([cat, words]) => words.map((w) => [w, cat] as const))
  .sort((a, b) => b[0].length - a[0].length);

export function categorize(name: string): Category {
  const n = ` ${name.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim()} `;
  for (const [word, cat] of ENTRIES) {
    if (n.includes(` ${word} `)) return cat;
  }
  // Simple plurals: "tomatoes", "onions", "carrots"
  const singular = n.replace(/(oes|es|s) $/, (m) => (m === "oes " ? "o " : " "));
  if (singular !== n) {
    for (const [word, cat] of ENTRIES) {
      if (singular.includes(` ${word} `)) return cat;
    }
  }
  return "other";
}
