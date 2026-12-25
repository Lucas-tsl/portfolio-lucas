import type {
  Profile,
  SkillGroup,
  Project,
  ContactSubject,
  ProjectStatus,
  ProjectCategory,
} from "@/types/portfolio.types";
import competences from "../../content/site/competences.json";
import profil from "../../content/site/profil.json";
import projets from "../../content/site/projets.json";

export type { Profile, SkillGroup as TechnologyItem, Project, ContactSubject, ProjectStatus, ProjectCategory };

// Les textes sont dans content/site/*.json : modifiables dans /admin/contenus, ou à la main.
// Temps de travail de la ville (workTime) : estimé d'après les commits, push et PR (et ceux de novi-map au début), séances
// coupées après 2 h sans activité, plus 1 h avant la première trace de chacune. Les travaux menés en parallèle ne comptent
// qu'une fois ; la nuit du 24 décembre 2026, où Claude a continué seul, n'est pas comptée (avec elle : 36 h).

export const profile: Profile = profil.profil;
export const contactSubjects: ContactSubject[] = profil.sujets;
export const projects = projets.projets as Project[];
export const skillGroups: SkillGroup[] = competences.domaines;
export const technologyItems = skillGroups;

// Bloc « Compétences » de l'accueil : 3 groupes, chacun appuyé sur une preuve concrète plutôt qu'un pourcentage.
// (Le détail complet par domaine reste dans skillGroups, utilisé par /about.)
export const homeSkills = competences.accueil;
export const homeSkillsExtra = competences.complement;

export const metrics = profil.chiffres.map((m) => ({ ...m, value: m.value.replace("{projets}", String(projects.length)) }));
