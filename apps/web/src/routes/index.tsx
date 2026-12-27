import { createFileRoute, redirect } from "@tanstack/react-router";

import { useAppName } from "@/app-name";
import { useRootScreens } from "@/root-screens";
import { QuestionsPage } from "@/questions";

const STARTER_PATHS = {
  // i18n-exempt: a path
  file: "apps/web/src/routes/index.tsx",
  // i18n-exempt: a path
  directory: "apps/web/src/routes/",
};

const Home = () => {
  const appName = useAppName();
  const { screens, texts } = useRootScreens();
  const Starter = screens.Starter;

  if (Starter) {
    return <Starter texts={texts} appName={appName} paths={STARTER_PATHS} />;
  }

  return <QuestionsPage />;
};

export const Route = createFileRoute("/")({
  beforeLoad: ({ context }) => {
    const to = context.landingPath();

    if (to !== undefined && to !== "" && to !== "/") {
      // oxlint-disable-next-line typescript/only-throw-error -- TanStack Router's redirect is thrown, by design
      throw redirect({ href: to });
    }
  },
  component: Home,
});
