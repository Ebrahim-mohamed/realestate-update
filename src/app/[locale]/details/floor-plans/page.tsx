import { TypeCard } from "./TypeCard";

// Edit the data here. Leave a value as "" to show "—" (and plan: null shows "Plan coming soon").
// To add a type, copy one line and change the letter.
const TYPES = [
  {
    letter: "A",
    plan: "/assets/floor_plans/type-a-model-a-hoz.webp",
    area: "182",
    bedrooms: "3",
    bathrooms: "3",
    price: "5,446,350",
    available: 14,
  },
  {
    letter: "B",
    plan: null,
    area: "",
    bedrooms: "",
    bathrooms: "",
    price: "",
    available: 20,
  },
  {
    letter: "C",
    plan: null,
    area: "",
    bedrooms: "",
    bathrooms: "",
    price: "",
    available: 16,
  },
  {
    letter: "D",
    plan: null,
    area: "",
    bedrooms: "",
    bathrooms: "",
    price: "",
    available: 16,
  },
];

export default function FloorPlan() {
  return (
    <div className="h-full w-full py-[3rem] flex gap-[3rem] max-[1100px]:flex-col max-[1100px]:gap-[5rem]">
      {TYPES.map((type, index) => (
        <TypeCard
          key={type.letter}
          letter={type.letter}
          plan={type.plan}
          area={type.area}
          bedrooms={type.bedrooms}
          bathrooms={type.bathrooms}
          price={type.price}
          available={type.available}
          modelParam={`model-${index + 1}`}
        />
      ))}
    </div>
  );
}