import { realms } from "~/realms/realms";
import { RealmCard } from "~/ui/RealmCard";

export default function Welcome() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <section className="max-w-2xl">
        <img src="/doodles/potSuccZigDark.svg" alt="" width={72} height={72} />
        <h1 className="mt-2 font-hand text-7xl leading-none">keep track of what you keep.</h1>
        <p className="mt-4 text-lg text-muted">
          care guides written by keepers, a log for every tank and terrarium, and a family tree for every
          line you breed. pick where you want to start.
        </p>
      </section>
      <section aria-label="realms" className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {realms.map((realm) => (
          <RealmCard key={realm.slug} realm={realm} />
        ))}
      </section>
    </main>
  );
}
