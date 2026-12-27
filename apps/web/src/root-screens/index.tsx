import type { RootScreens, RootTexts } from "../root-screens";

const FRENCH: RootTexts = {
  lang: "fr",
  dir: "ltr",
  missingChunkTitle: "L’application a été mise à jour",
  missingChunk:
    "Cette page n’a pas pu se charger. Recharge pour obtenir la dernière version.",
  reload: "Recharger",
  errorTitle: "Une erreur est survenue",
  errorDescription:
    "Cette page a rencontré un problème inattendu. Réessaie ou reviens dans un instant.",
  retry: "Réessayer",
  errorDetails: "Détails",
  notFound: "Page introuvable",
  notFoundDescription: "Rien ne se trouve à cette adresse.",
  home: "Aller à l’accueil",
  starterEyebrow: "Pour commencer",
  starterHint: ({ file, directory }) => (
    <>
      Modifie {file} ou ajoute une route dans {directory}.
    </>
  ),
};

export default {
  resolveLocale: () => "fr",
  texts: () => FRENCH,
} satisfies RootScreens;
