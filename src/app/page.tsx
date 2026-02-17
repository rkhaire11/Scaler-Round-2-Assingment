import Quiz from "@/components/Quiz";
import Leaderboard from "@/components/Leaderboard";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-14 max-w-screen-2xl items-center mx-auto px-4">
          <div className="mr-4 flex">
            <a className="mr-6 flex items-center space-x-2" href="/">
              <span className="hidden font-bold sm:inline-block">
                ⚡ BrainBolt
              </span>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 container max-w-screen-2xl mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            <section>
              <div className="mb-4">
                <h2 className="text-3xl font-extrabold tracking-tight">Quiz Arena</h2>
                <p className="text-muted-foreground">
                  Answer correctly to increase difficulty and score multipliers. Watch out for streak resets!
                </p>
              </div>
              <Quiz />
            </section>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <section>
              <div className="mb-4">
                <h2 className="text-2xl font-bold tracking-tight">Live Standings</h2>
                <p className="text-muted-foreground">
                  Updates in real-time.
                </p>
              </div>
              <Leaderboard />
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t py-6 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row mx-auto px-4">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">

          </p>
        </div>
      </footer>
    </div>
  );
}
