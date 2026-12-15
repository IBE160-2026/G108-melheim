"use client";

import { MessageView } from "@/components/ui/MessageView";
import { PageFrame } from "@/components/ui/PageFrame";
import { PrimaryLink } from "@/components/ui/PrimaryLink";
import { notFoundPage } from "@/lib/errors";
import { useLoggedIn, type LoggedIn } from "@/modules/identity/useLoggedIn";

/** The not-found content; the way on depends on whether the visitor is logged in. */
export function NotFoundContent({ loggedIn }: { loggedIn: LoggedIn }) {
  return (
    <MessageView message={notFoundPage}>
      {loggedIn === null ? null : loggedIn ? (
        <PrimaryLink href="/">Til hjem</PrimaryLink>
      ) : (
        <PrimaryLink href="/logg-inn">Til innlogging</PrimaryLink>
      )}
    </MessageView>
  );
}

/**
 * Not-found page (UX-DR52): «Til hjem», or «Til innlogging» for a visitor who
 * is logged out. No HUD and no «Logg ut»: the page shows no student data.
 */
export function NotFoundView() {
  const loggedIn = useLoggedIn();
  return (
    <PageFrame busy={loggedIn === null}>
      <NotFoundContent loggedIn={loggedIn} />
    </PageFrame>
  );
}
