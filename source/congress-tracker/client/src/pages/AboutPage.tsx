import { useEffect, useState, type ReactNode } from "react";
import { ExternalLink, ChevronDown, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

/* ── Layout helpers ──────────────────────────────────────────────────────── */

const OVERVIEW: { id: string; label: string }[] = [
  { id: "what-is-civicism", label: "What is Civicism?" },
  { id: "quiz", label: "The ideology quiz" },
  { id: "compass-today", label: "How the compass works today" },
  { id: "sources", label: "Data sources" },
];

const NEW_SCORE: { id: string; label: string }[] = [
  { id: "goals", label: "Goals" },
  { id: "axes", label: "What the two axes mean" },
  { id: "inputs", label: "What goes in" },
  { id: "building", label: "How a position is built" },
  { id: "votes", label: "Bringing in the voting record" },
  { id: "gap", label: "Say versus do" },
  { id: "ballot", label: "Ballot measures" },
  { id: "checks", label: "How I'll check it" },
  { id: "roadmap", label: "Roadmap" },
  { id: "risks", label: "Known risks" },
];

function PageMenu() {
  return (
    <nav aria-label="On this page" className="mb-12 rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-5 pt-5 pb-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Overview</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {OVERVIEW.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollToId(s.id)}
              className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5"
            >
              {s.label}
              <ArrowDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          ))}
        </div>
      </div>
      <div className="border-t border-border bg-muted/20 px-5 pt-4 pb-5">
        <button
          type="button"
          onClick={() => scrollToId("new-score")}
          className="mb-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary"
        >
          Where the scores are headed
        </button>
        <ol className="grid grid-cols-1 sm:grid-cols-2 sm:grid-rows-5 sm:grid-flow-col gap-x-6">
          {NEW_SCORE.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => scrollToId(s.id)}
                className="group flex w-full items-baseline gap-3 rounded-md px-2 py-1.5 text-left text-sm text-foreground transition-colors hover:bg-primary/10"
              >
                <span className="w-5 shrink-0 text-right text-xs font-semibold tabular-nums text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="group-hover:text-primary">{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

// Routing uses the URL hash (#/about), so in-page links scroll instead of navigating.
function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mb-12 scroll-mt-24">
      <h2 className="text-xl font-bold text-foreground mb-3">{title}</h2>
      {children}
    </section>
  );
}

function Sub({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div id={id} className="mt-9 scroll-mt-24">
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      {children}
    </div>
  );
}

function P({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-muted-foreground leading-relaxed mb-3", className)}>{children}</p>;
}

function SimpleTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto my-4 rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40">
          <tr>
            {head.map((h) => (
              <th key={h} className="text-left font-semibold text-foreground px-3 py-2 align-bottom">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border">
              {r.map((c, j) => (
                <td key={j} className={cn("px-3 py-2 align-top text-muted-foreground", j === 0 && "text-foreground font-medium")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Math (KaTeX loads only when a details panel is opened) ──────────────── */

type Katex = typeof import("katex");
let katexPromise: Promise<Katex> | null = null;
function loadKatex() {
  if (!katexPromise) {
    katexPromise = Promise.all([import("katex"), import("katex/dist/katex.min.css")]).then(
      ([k]) => (k as unknown as { default?: Katex }).default ?? k,
    );
  }
  return katexPromise;
}

function Formula({ tex }: { tex: string }) {
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    loadKatex()
      .then((katex) => {
        if (live) setHtml(katex.renderToString(tex, { displayMode: true, throwOnError: false }));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [tex]);
  if (!html) {
    return <pre className="text-xs bg-muted/40 rounded-md p-3 overflow-x-auto whitespace-pre-wrap">{tex}</pre>;
  }
  return <div className="overflow-x-auto py-1 text-foreground" dangerouslySetInnerHTML={{ __html: html }} />;
}

function TechDetails({ title = "Technical details", children }: { title?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="group mt-4 rounded-lg border border-border bg-card"
      onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
    >
      <summary className="flex cursor-pointer select-none list-none items-center justify-between px-4 py-3 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      {open && <div className="space-y-3 border-t border-border px-4 py-4 text-sm leading-relaxed text-muted-foreground">{children}</div>}
    </details>
  );
}

/* ── Diagrams ────────────────────────────────────────────────────────────── */

function StepColumn({ label, steps }: { label: string; steps: [string, string][] }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 text-center">{label}</div>
      <ol className="space-y-2">
        {steps.map(([name, detail], i) => (
          <li key={name} className="rounded-lg border border-border bg-card px-3 py-2.5">
            <div className="text-sm font-semibold text-foreground">
              {i + 1}. {name}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">{detail}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Pipeline() {
  return (
    <figure className="my-6" aria-label="How text and votes become a position">
      <div className="grid gap-4 md:grid-cols-2">
        <StepColumn
          label="From what they say"
          steps={[
            ["Collect text", "Speeches, press releases, platforms, endorsements"],
            ["Split into statements", "One position per passage, with source and date"],
            ["Tag area and stance", "Economic, social or neither"],
            ["Pick evidence per issue", "The few most relevant statements per member"],
            ["Compare pairs", "Who is further right? Both orders"],
            ["Fit ratings and ranges", "Thousands of comparisons become a position"],
          ]}
        />
        <StepColumn
          label="From how they vote"
          steps={[
            ["Roll-call votes", "Every recorded vote (Voteview)"],
            ["Label each vote's direction", "Does Yes move policy left or right?"],
            ["Review disagreements", "Checked by hand, every call logged"],
            ["Fit positions per axis", "Economic and social votes separately"],
          ]}
        />
      </div>
      <div className="flex justify-center py-2 text-muted-foreground">
        <ArrowDown className="h-5 w-5" />
      </div>
      <div className="mx-auto max-w-md rounded-lg border-2 border-primary/60 bg-primary/10 px-4 py-3 text-center">
        <div className="text-sm font-semibold text-foreground">Combine text and votes</div>
        <div className="text-xs text-muted-foreground mt-0.5">Weighted by precision; the difference is the say-versus-do gap</div>
      </div>
      <div className="flex justify-center py-2 text-muted-foreground">
        <ArrowDown className="h-5 w-5" />
      </div>
      <div className="mx-auto max-w-md rounded-lg border border-border bg-card px-4 py-3 text-center">
        <div className="text-sm font-semibold text-foreground">Check, then publish</div>
        <div className="text-xs text-muted-foreground mt-0.5">Positions, ranges, the gap, and links to the evidence</div>
      </div>
    </figure>
  );
}

const PHASES: { name: string; items: string[]; gate?: string }[] = [
  {
    name: "Set up",
    items: ["Write the codebook that defines each axis", "Build the database of statements and a coverage report", "Gather the benchmarks; set aside 20 test senators"],
    gate: "Codebook and pass/fail targets agreed",
  },
  {
    name: "Senate pilot",
    items: ["Collect speeches, press releases, platforms and endorsements", "Tag statements and run the pairwise comparisons", "Score Senate votes on both axes", "Run the checks on 80 senators"],
    gate: "Beats the current scores and orders same-party senators correctly at least 70% of the time",
  },
  {
    name: "Full build",
    items: ["Extend to all 535 members", "Score ballot measures by what a Yes vote does", "Combine text and votes; compute the gap", "Score the 20 held-out senators"],
    gate: "Held-out senators pass every check; big movers reviewed by hand",
  },
  {
    name: "Launch",
    items: ["Ranges, evidence links and the gap on member pages", "Monthly refresh; add Bluesky, and X if affordable", "Retire the current single-model scores"],
  },
];

function Roadmap() {
  return (
    <ol className="my-5 space-y-0">
      {PHASES.map((p, i) => (
        <li key={p.name} className="relative pl-8">
          <span
            className={cn(
              "absolute left-[7px] top-0 bottom-0 w-px bg-border",
              i === PHASES.length - 1 && "bottom-auto h-4",
            )}
            aria-hidden
          />
          <span className="absolute left-0 top-1 h-[15px] w-[15px] rounded-full border-2 border-primary bg-background" aria-hidden />
          <div className="pb-2">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-semibold text-foreground">
                Phase {i}: {p.name}
              </span>
            </div>
            <ul className="mt-1.5 list-disc list-inside text-sm text-muted-foreground space-y-0.5">
              {p.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
          {p.gate && (
            <div className="mb-4 mt-2 rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Before moving on:</span> {p.gate}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

/* ── Page ────────────────────────────────────────────────────────────────── */

const TEX = {
  bt: String.raw`P(i \succ j) = \sigma\left(\theta_i - \theta_j + \gamma\, o_{ij}\right), \qquad \sigma(z) = \frac{1}{1+e^{-z}}`,
  btLik: String.raw`\ell(\theta,\gamma) = \sum_{(i,j)} \Big[ y_{ij}\log\sigma(\theta_i-\theta_j+\gamma o_{ij}) + (1-y_{ij})\log\sigma(\theta_j-\theta_i-\gamma o_{ij}) \Big] - \frac{1}{2\tau^2}\sum_i \theta_i^2`,
  rescale: String.raw`x_i = \operatorname{clip}\!\left(-0.9 + 1.8\,\frac{\theta_i - q_{05}}{q_{95} - q_{05}},\; -1,\; 1\right)`,
  irt: String.raw`P(\text{Yea}_{ij}) = \sigma\left(\beta_j\,\theta_i - \alpha_j\right), \qquad \beta_j = d_j\, e^{b_j}`,
  combine: String.raw`x = \frac{w_t x_t + w_v x_v}{w_t + w_v}, \qquad w_t = \frac{\lambda}{s_t^2}, \quad w_v = \frac{1}{s_v^2}, \qquad s = \frac{1}{\sqrt{w_t + w_v}}`,
  gap: String.raw`g = x_t - x_v, \qquad s_g = \sqrt{s_t^2 + s_v^2}, \qquad z = g / s_g`,
  endorse: String.raw`E_m = \tfrac{1}{2}\Big(\overline{\ell}_{\text{Yes backers}} - \overline{\ell}_{\text{No backers}}\Big)`,
  county: String.raw`\text{Yes}_{c,m} = a_m + b_m\, R_c + \varepsilon_{c,m}`,
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-foreground">About Civicism</h1>
      <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
        A nonpartisan civic engagement tool for tracking Congress, exploring political ideology, and understanding your local ballot.
      </p>

      <PageMenu />

      <Section id="what-is-civicism" title="What is Civicism?">
        <P>
          Civicism is a free, open tool for making the U.S. political landscape easier to read. It brings public voting records, interest-group ratings and ballot measure information together in one place, so anyone can see how their representatives vote, where they fall ideologically, and how upcoming ballot measures line up with their own views.
        </P>
        <P className="mb-0">
          The project is nonpartisan. It doesn't advocate for any candidate, party or policy position, and every score on the site is calculated from public data.
        </P>

        <Sub id="quiz" title="The ideology quiz">
          <P className="mb-0">
            The quiz places you on the same compass as members of Congress using a short set of policy questions across nine policy areas. Your result stays in your browser for the current session and is never sent to a server. Once you've taken it, the Ballot Measures page uses your answers to show how each upcoming measure lines up with your views.
          </P>
        </Sub>
      </Section>

      <Section id="compass-today" title="How the compass works today">
        <P>
          Every member of Congress sits on two axes. The horizontal axis is economic: more public spending, redistribution and regulation on the left, lower taxes, less regulation and market solutions on the right. The vertical axis is social, with socially progressive positions at the bottom and socially conservative positions at the top. That gives four quadrants: American Left (bottom left), Libertarian (bottom right), American Right (top right) and Communitarian Conservative (top left).
        </P>
        <P>
          Right now, a current member's position comes from an AI model (Anthropic's Claude) that reads a structured summary of their record: the bills they sponsored and cosponsored, their committee assignments, their interest-group ratings, the industries behind their PAC donations, and their substantive roll-call votes since the 117th Congress. Its scores are calibrated against a small set of reference members whose positions are well documented. Former members, and the few current members without enough data yet, are placed using Voteview's DW-NOMINATE scores.
        </P>
        <P className="mb-0">
          That approach works reasonably well, but it has real weaknesses. It depends on one model's overall impression of each member, it can't say how confident it is, and it hasn't been tested against outside benchmarks. So I'm rebuilding it.
        </P>
      </Section>

      <Section id="new-score" title="Where the scores are headed">
        <P>
          I'm building a new way to measure ideology that looks at what members say as well as how they vote. None of this is live yet: the compass keeps using the current method until the new scores pass the checks described below.
        </P>

        <Sub id="goals" title="Goals">
          <P>
            The aim is a scoring system that places current and former members of Congress on the economic and social axes using their whole public record, not just roll-call votes. The same approach will place ballot measures, and the quiz puts you on the same axes, so you can see how close you are to the people who represent you and get recommendations on the measures you'll actually vote on.
          </P>
          <P>
            Vote-based measures like DW-NOMINATE are the standard, and they're good. But members mostly vote with their party, so votes blur the difference between economic and social positions, say little about members who rarely break ranks, and say almost nothing about new members. What members say can fill those gaps. It also makes it possible to measure something votes can't: the gap between what a member says and how they vote.
          </P>
          <P>A few rules shape the whole design:</P>
          <ul className="list-disc pl-5 text-muted-foreground space-y-1.5 leading-relaxed">
            <li>AI models judge specific statements and bills, and statistics turn many small judgments into a position. No step asks a model for one final number about a person.</li>
            <li>A score has to change when a statement flips from "support" to "oppose." Anything that can't tell the difference is only used to find relevant text, never to score it.</li>
            <li>Every placement links back to the statements and votes behind it.</li>
            <li>Members with little evidence get a wider range, not a confident dot.</li>
            <li>Each phase has to pass checks against outside benchmarks before the next one starts.</li>
            <li>The same inputs always give the same results.</li>
          </ul>
        </Sub>

        <Sub id="axes" title="What the two axes mean">
          <SimpleTable
            head={["Axis", "Left (−1)", "Right (+1)", "Covers"]}
            rows={[
              ["Economic", "More public spending, redistribution, regulation, labor protection", "Lower taxes, less regulation, market solutions, spending restraint", "Taxes, budget, health financing, labor, trade, energy and environment, housing, welfare"],
              ["Social", "Expanded civil liberties, abortion access, LGBTQ protections, criminal-justice reform, looser immigration", "Traditional values, abortion restrictions, tough-on-crime, gun rights, immigration restriction", "Abortion, LGBTQ issues, guns, crime and policing, immigration, religion, voting rules, drugs"],
            ]}
          />
          <P>
            The definitions are based on U.S. policy positions, not party, so a Democrat who backs gun rights scores to the right on that issue. Harder calls, like trade and tech regulation, get decided once, written down in a published codebook, and applied the same way everywhere. Foreign and defense policy is left out of both axes for now, because hawk versus dove doesn't line up neatly with left and right in either party.
          </P>
          <P className="mb-0">
            For each member and each Congress, the new score will show a combined position on each axis, the text-only and vote-only positions behind it, a 90% range around each, the say-versus-do gap, and the handful of statements and votes that moved the score most.
          </P>
        </Sub>

        <Sub id="inputs" title="What goes in">
          <SimpleTable
            head={["Source", "What it shows", "When"]}
            rows={[
              ["Floor speeches (Congressional Record)", "Considered, on-the-record positions", "From the start"],
              ["Press releases", "What an office chooses to promote", "From the start"],
              ["Campaign issue pages", "Stated platform", "From the start"],
              ["Endorsements and ratings", "Who backs them: unions, the NRA, Planned Parenthood, the Chamber of Commerce and others", "From the start"],
              ["Roll-call votes (Voteview)", "What they actually did", "From the start"],
              ["Bills sponsored and cosponsored", "What they put their name to", "From the start"],
              ["Vote Smart's Political Courage Test", "Positions in their own words", "Used to check the scores"],
              ["Bluesky posts", "Day-to-day messaging", "Later"],
              ["X posts", "Day-to-day messaging", "Later, if affordable"],
              ["Campaign donors (FEC)", "Who funds them", "Maybe later"],
            ]}
          />
          <P className="mb-0">
            Collection starts with the current 119th Congress, then goes back to the 118th to check that scores hold steady. Every document is stored with its source, date and link, and each member gets a coverage report so thin evidence is visible before anything is scored.
          </P>
        </Sub>

        <Sub id="building" title="How a position is built">
          <P>
            Each document is split into statements: the smallest passage that takes a position, usually a paragraph. Procedural remarks, tributes and constituent-service announcements are dropped. A fast AI model then tags each statement with its policy area, which axis it falls on, and whether it actually takes a position. I hand-check a sample of 500 and require 90% agreement.
          </P>
          <P>
            Then comes the core step. Asking a model to put someone on a −1 to +1 scale gives answers that drift with wording. Instead, the system shows it two members' statements on the same issue, say the minimum wage, and asks which one is further right. People and models are much more consistent at that kind of comparison, and researchers have used it to closely reproduce vote-based scores for senators (Wu, Nagler, Tucker and Messing, 2023). Names, parties and references to either party are hidden, so the model judges positions rather than labels. Every comparison runs twice with the order swapped, and a judgment that flips with the order counts as a tie.
          </P>
          <P>
            A rating model, the same idea behind chess ratings, turns thousands of these comparisons into a position for each member. About 30 comparisons per member per axis is enough, with extra ones going to members whose position is still uncertain. Text embeddings help pick which statements to compare, but for now they don't score anything. Down the line I'd like to extend this with several AI agents taking on different judging roles.
          </P>
          <P>
            Members with fewer than about 20 position-taking statements on an axis get a low-coverage flag, and their combined score leans on their votes.
          </P>
          <Pipeline />
          <TechDetails title="Technical details: comparisons, ranges and scale">
            <p>
              Each member has a latent position θ on each axis. A comparison of member i against member j gives an outcome y: 1 if i is judged clearly further right, 0.75 if i leans further right, 0.5 if the model can't tell, and the mirror values when j is further right. The comparison model is Bradley–Terry, with a term γ for any bias toward whichever member is shown first (o is +1 when i is shown first, −1 otherwise):
            </p>
            <Formula tex={TEX.bt} />
            <p>Positions are fitted by maximizing a penalized likelihood. The penalty (τ = 1.5 to start) centers the scale and keeps members with few comparisons from drifting to the extremes:</p>
            <Formula tex={TEX.btLik} />
            <p>
              After a first random round, new pairs go where the model is least sure, which gets the most information out of each comparison. Uncertainty comes from a cluster bootstrap: resample comparison pairs (keeping both orders together), refit 500 times, and take the 5th to 95th percentile as the 90% range. Thurstone (probit) models give nearly identical rankings; the Davidson model, which treats ties formally, is the upgrade if "can't tell" turns out to be common.
            </p>
            <p>Positions are rescaled so the chamber's 5th and 95th percentiles land at −0.9 and +0.9, with those reference points frozen after the pilot:</p>
            <Formula tex={TEX.rescale} />
            <p>
              This makes the scale relative: 0 is the middle of the current Senate, not an absolute center, and an economic +0.5 isn't directly comparable to a social +0.5.
            </p>
          </TechDetails>
        </Sub>

        <Sub id="votes" title="Bringing in the voting record">
          <P>
            Votes are scored separately on the same two axes. Each roll-call vote is labeled once by two AI models, recording whether a Yes vote moves policy left or right on the economic axis, the social axis, or neither. When the two disagree, I review the vote by hand. A standard ideal-point model, the statistical approach behind most vote-based scores, then places members using only the economic votes for one axis and only the social votes for the other.
          </P>
          <P className="mb-0">
            The text and vote scores are then combined with a weighted average that leans on whichever one is more precise for that member, with one overall balance between text and votes per axis, tuned against the benchmarks below. Both separate scores stay visible.
          </P>
          <TechDetails title="Technical details: vote model and combining">
            <p>For member i and roll call j, using only votes labeled as touching the axis, the model is a two-parameter item-response model:</p>
            <Formula tex={TEX.irt} />
            <p>
              Here d is the direction label (+1 if Yea moves policy right, −1 if left), so each vote's direction is fixed in advance and only its strength b and difficulty α are learned. Priors: θ ~ N(0, 1), b ~ N(0, 1), α ~ N(0, 2²). Votes labeled "neither" and lopsided votes with more than 97.5% on one side are dropped, and missed votes are treated as missing at random, which is shaky for strategic absences. Unlike DW-NOMINATE, which finds its dimensions from the data, labeling each vote fixes what each axis means.
            </p>
            <p>With a text estimate x_t (standard error s_t) and a vote estimate x_v (standard error s_v), both on the same scale:</p>
            <Formula tex={TEX.combine} />
            <p>
              λ is one number per axis, tuned on the 80 training senators; λ = 1 is pure precision weighting, and λ below 1 trusts text less than its precision suggests. This assumes text and vote errors are independent, which isn't fully true since both partly reflect party, so the combined range is somewhat too narrow. A split-half check in the pilot measures by how much. A joint model that treats both as noisy measures of one position is the upgrade if this version validates poorly.
            </p>
          </TechDetails>
        </Sub>

        <Sub id="gap" title="Say versus do">
          <P>
            The difference between a member's text score and vote score is published as the say-versus-do gap. With hundreds of members and two axes, some gaps will look large by chance, so a gap is only flagged when it holds up after correcting for that. When it does, the member's page says so in plain terms, for example: "Talks more moderately on economics than they vote."
          </P>
          <P className="mb-0">
            The gap is relative. Both scores are measured against the same chamber, so a flag means a member talks further left or right than they vote compared with their colleagues, not compared with some absolute standard.
          </P>
          <TechDetails title="Technical details: the gap">
            <Formula tex={TEX.gap} />
            <p>
              A gap is flagged only if it survives a Benjamini–Hochberg false-discovery correction at 10% across all members and both axes. With 200 tests in the Senate, a plain 90% cutoff would flag about 20 senators by chance alone.
            </p>
          </TechDetails>
        </Sub>

        <Sub id="ballot" title="Ballot measures">
          <P>
            Ballot measures go through the same comparison approach, scored by what a Yes vote does, so the quiz can compare you to members and measures on one scale. Each measure is read from its full Ballotpedia page: the official ballot language, what Yes and No each do, and the fiscal impact. The type of measure matters too. On a veto referendum, for example, a Yes vote keeps the law.
          </P>
          <P>
            One AI model writes a plain sentence, "A Yes vote does X," and a second checks it against the official ballot language. Mismatches go to human review. The measure is then placed by comparing it with other measures and with member statements on the same issue. Endorsements give an independent check: the average lean of the groups backing Yes, minus that of the groups backing No. Whether a measure is labeled partisan follows from how strong its score is, not from keyword rules.
          </P>
          <P className="mb-0">
            Every election brings a built-in test. Measures scored strongly left or right should do better in counties that voted for the matching presidential candidate. If they don't, the score is suspect.
          </P>
          <TechDetails title="Technical details: endorsements and the county check">
            <p>Each endorsing group g gets a lean ℓ equal to the average position of the members it endorsed or rated highly (for parties, the average of their members). For measure m:</p>
            <Formula tex={TEX.endorse} />
            <p>
              If one side has no listed backers, only the other side counts; measures with fewer than two backers in total get no endorsement score. This score cross-checks the comparison-based placement rather than being averaged into it.
            </p>
            <p>After an election, the county Yes share for each measure is regressed on the county's Republican presidential vote share:</p>
            <Formula tex={TEX.county} />
            <p>Across measures, the slope b should rise with the measure's score. The correlation between the two across 2026's roughly 160 measures is the main ballot-measure check.</p>
          </TechDetails>
        </Sub>

        <Sub id="checks" title="How I'll check it">
          <P>
            The new scores only replace the current ones if they match outside benchmarks at least as well and add something votes alone don't. These targets are still being finalized.
          </P>
          <SimpleTable
            head={["Check", "Compared with", "Target"]}
            rows={[
              ["Broad agreement", "DW-NOMINATE", "Correlation of 0.85 or higher; much higher would mean little is added"],
              ["Issue groups", "Interest-group scorecards (labor, business, gun, abortion and environmental groups)", "0.75 or higher on the matching axis"],
              ["Own words", "Vote Smart survey answers, where available", "Better than the current scores"],
              ["Within-party order", "Blind human judgments of 100 same-party pairs", "Agrees at least 70% of the time (a coin flip gets 50%)"],
              ["Stability", "Two halves of each member's statements", "Correlation of 0.8 or higher"],
              ["Wording", "Reruns with reworded prompts", "Median shift of 5 places or fewer"],
              ["Ballot measures", "Endorsements and county results", "Better than the current scores"],
            ]}
          />
          <P className="mb-0">
            For now I'm the review panel; the plan is a blind panel of three to five people with a mix of political views. Anyone whose position moves more than 0.3 from today's gets a manual look before the change goes live, and every judgment call is logged and published alongside the method. Twenty senators are set aside before any tuning and only scored at the very end, as a final test.
          </P>
        </Sub>

        <Sub id="roadmap" title="Roadmap">
          <Roadmap />
        </Sub>

        <Sub id="risks" title="Known risks">
          <P>
            The biggest risk is that text mostly rediscovers party and adds little beyond votes. The Senate pilot is designed to find that out early. A few others I'm watching:
          </P>
          <ul className="list-disc pl-5 text-muted-foreground space-y-1.5 leading-relaxed">
            <li>An AI model's own leanings could leak into the scores. Hiding names and parties, blind human review and wording tests are there to catch that.</li>
            <li>What members say is often written by staff for a particular audience, so floor speeches count for more than press releases, and text and vote scores are always shown separately.</li>
            <li>Some members produce far more text than others, so statements are capped per member per issue.</li>
            <li>Economic and social views move together in Congress, so the two axes may end up closely related. If they do, I'll say so rather than stretch the chart to look two-dimensional.</li>
            <li>Deciding what counts as left or right takes judgment, which is why the codebook and every disputed call will be published.</li>
          </ul>
        </Sub>
      </Section>

      <Section id="sources" title="Data sources">
        <div className="space-y-4">
          <SourceCard name="Voteview" url="https://voteview.com" host="voteview.com">
            Roll-call votes and member rosters for every Congress, and the DW-NOMINATE ideology scores used to place former members on the compass. Vote records are refreshed daily.
          </SourceCard>
          <SourceCard name="GovTrack.us" url="https://www.govtrack.us" host="govtrack.us">
            Bills each member has sponsored and cosponsored, member IDs, and links to vote and bill details.
          </SourceCard>
          <SourceCard name="Congress.gov" url="https://www.congress.gov" host="congress.gov">
            Bill titles and links to full bill pages, and official member photos from the Biographical Directory of Congress.
          </SourceCard>
          <SourceCard name="congress-legislators" url="https://github.com/unitedstates/congress-legislators" host="github.com/unitedstates">
            Current committee assignments and leadership roles, from the open @unitedstates project.
          </SourceCard>
          <SourceCard name="Interest-group ratings">
            Scorecards from the League of Conservation Voters, Planned Parenthood Action and NumbersUSA, covering environmental, abortion and immigration votes.
          </SourceCard>
          <SourceCard name="OpenSecrets" url="https://www.opensecrets.org" host="opensecrets.org">
            PAC contributions to each member, grouped by industry (2022 election cycle).
          </SourceCard>
          <SourceCard name="Ballotpedia" url="https://ballotpedia.org" host="ballotpedia.org">
            Statewide ballot measures: descriptions, election dates, results and vote counts. Refreshed weekly.
          </SourceCard>
          <SourceCard name="Anthropic's Claude">
            Not a data source, but part of how the data are used: Claude models produce the current ideology scores, the issue summaries on member pages, and the leanings of ballot measures.
          </SourceCard>
        </div>
      </Section>
    </div>
  );
}

function SourceCard({ name, url, host, children }: { name: string; url?: string; host?: string; children: ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="font-semibold text-foreground">{name}</span>
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-0.5 text-xs">
            {host} <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
