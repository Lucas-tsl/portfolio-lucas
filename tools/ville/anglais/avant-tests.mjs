// Vitest : fabrique la ville en anglais une fois, avant tous les tests.
import { ecrire, fabriquer } from "./generer.mjs";

export default function avantTests() { ecrire(fabriquer()); }
