# Studio Home: five apps, one home

Projects, Clients, Finance, Hiring and Sales in one app, for a studio whose people jump between them all day.

![Home and the client page on a laptop, and the client page on a phone](docs/screens.png)

## The idea

Five tools feel like one product when they answer the same question. Here it is: **whose move is it, and by when?** Every project, message, invoice, candidate and deal carries the same small record: who has to act, what they have to do, the teammate in charge, and a date. Home, the client page and all five lists are different views of that record.

Orange always means waiting on us. Blue always means waiting on them. The words are always there too.

## Where to look

| Page | Address | What it does |
|---|---|---|
| Home | `/` | What is late or due today for you, from all five apps. The next call comes first. The studio head can switch to the whole studio. |
| Before the client call | `/clients/marigold` | The last thing they said, then what waits on us and on them, then projects, money, sales and hiring. |
| Someone with two apps | `/?as=dev` | An editor with Projects and Clients. Or use "Viewing as" in the header. |
| Design system | `/design-system` | Colours, type, spacing and 8 components. |

## Choices

- **Two apps is not five apps with locks.** The other three disappear from the menu, Home and the client page, and the client page says what is left out. A link to an app you do not have explains why.
- **Home starts with your own work.** Six things are easier to act on than nineteen. Someone who runs the studio can switch to everyone's.
- **Home only shows today.** Later work stays in its app. Things waiting on others appear once they are due, because that is when someone should chase.
- **The client's words come first.** They are the one thing you cannot afford to miss on a call. What waits on us and on them is on the first screen too, on a laptop and a phone.
- **An overdue invoice can be our fault.** Oakline has not paid because we forgot a PO number, so it sits under "Waiting on us".
- **All five apps use one page.** Same search, same tabs, and the next move is always the last column.
- **The design system stays small.** 5 type sizes, 8 components, and each colour has one job. The content of both main screens uses only those parts.

## Sample data

Everything in `data/` is made up: 6 clients, 6 teammates, 10 projects, 9 invoices, 6 candidates and 5 deals. The clock is fixed at Friday 20 November 2026, 10:00, so the call is always 10 minutes away. Marking something done moves the record on (a paid invoice leaves the total owed, a sent one starts waiting on the client) and lasts until you refresh. There is no server.

## Run it

Needs Node 22.18 or newer.

```bash
npm install
npm run dev
npm test               # the rules: who, when, and what each person sees
npm run test:browser   # laptop and phone, both themes, accessibility (needs Chrome)
```

Built with React, Vite and Tailwind. The rules are in `src/lib/moves.ts`, the components in `src/ui/`. `vercel.json` sends every address to the app, so links and refresh work.

## How I used AI

I drove the architecture, design, and quality standards across both parts, using the AI coding assistant to accelerate scaffolding, sample data, baseline tests, and README drafts. I personally reviewed every output and directed the key improvements—refactoring it into a full-width layout with a table view, a collapsible sidebar, and custom color themes.
