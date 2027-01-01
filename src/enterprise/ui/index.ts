// S5, M3: the Enterprise district for the shell (K1) to compose. The view and actions (model.ts) are the seam H1's engine fills.
export { District, Facade, InvestorPanel, BuyToggle, type DistrictProps } from './District';
export { fromSim, simActions, FACADE, type BusinessView, type BuyMode, type DistrictActions, type DistrictView, type InvestorView } from './model';
export { revenue, revenueNum, revenueRate } from './revenue';
export { WelcomeBack, duration } from './WelcomeBack';
export { awayFromSim, milestonesCrossed, type AwayView } from './model';
export { BEAT_MS } from './District';
// H1 fh-h1-018: the same seam on the real engine (src/enterprise/engine).
export { awayFromEngine, engineActions, fromEngine } from './engineModel';
