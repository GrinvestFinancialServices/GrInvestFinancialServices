import {
  ArrowLeftRight, Armchair, Award, Banknote, BookOpen, Bot, BriefcaseBusiness, CalendarClock, CalendarDays, Calculator, Camera, Car, ChartPie, CirclePause, ChartNoAxesCombined, ClipboardCheck, ClipboardList, Clock, Coins, Eye, FileCheck, Flag, Hourglass, KeyRound, Landmark, LifeBuoy, Percent, ReceiptText, Scale, School, Sprout, Sunrise, WalletCards, FileText, Gem, GraduationCap, HandCoins, HandHelping, Handshake, HeartPulse, House, Laptop, Megaphone, Network,
  Layers, Lightbulb, LockKeyhole, Phone, PiggyBank, Repeat, ScanLine, Search, Shield, ShieldCheck, ShieldUser, SlidersHorizontal, Star, Target, TrendingUp, UserRoundPen, UsersRound,
} from "lucide-react";
import { icons as iconNames } from "./iconNames";

// These can also be chosen in the admin panel.
export const icons = {
  chart: ChartNoAxesCombined, layers: Layers, target: Target, armchair: Armchair, graduation: GraduationCap, shield: Shield, heart: HeartPulse, car: Car, sliders: SlidersHorizontal, users: UsersRound, briefcase: BriefcaseBusiness,
  handshake: Handshake, filecheck: FileCheck, shieldcheck: ShieldCheck, eye: Eye, repeat: Repeat, lock: LockKeyhole, camera: Camera, scan: ScanLine, person: UserRoundPen, calculator: Calculator, help: HandHelping, star: Star, house: House, piggy: PiggyBank, coins: Coins,
  calendar: CalendarDays, clock: Clock, book: BookOpen, bulb: Lightbulb, phone: Phone, award: Award, growth: TrendingUp, search: Search, document: FileText, bot: Bot, laptop: Laptop, megaphone: Megaphone, network: Network, flag: Flag,
};
if (process.env.NODE_ENV !== "production" && Object.keys(icons).join() !== iconNames.join()) console.error("Icons: please update iconNames.js.");

export const calculatorIcons = {
  sip: Target, lumpsum: PiggyBank, stp: Repeat, swp: HandCoins, "investment-delay": CalendarClock, retirement: Armchair, "life-insurance": ShieldUser, "education-cost": GraduationCap,
  "marriage-expense": Gem, "goal-planning": ClipboardCheck, inflation: ChartNoAxesCombined, cagr: TrendingUp, "step-up-sip": Layers, emi: Calculator, "home-loan": House,
  "personal-loan": UsersRound, "car-loan": Car, "education-loan": BookOpen, "loan-prepayment": Banknote, "loan-eligibility": ClipboardList,
  "sip-lumpsum": Coins, "daily-sip": Sunrise, "weekly-sip": CalendarDays, "monthly-vs-yearly-sip": CalendarClock, "sip-target": Target, "sip-pause": CirclePause, "sip-top-up": TrendingUp, "inflation-adjusted-sip": ShieldCheck, "sip-vs-lumpsum": Scale,
  "retirement-income": Armchair, "swp-corpus": PiggyBank, "swp-sustainability": Hourglass, "monthly-income": WalletCards, "swp-vs-fd": Landmark, "swp-vs-sip": ArrowLeftRight,
  "compound-interest": Percent, "power-of-compounding": Sprout, "wealth-creation": Gem, "future-value": ChartNoAxesCombined, "present-value": Clock, "rule-of-72": Repeat, "investment-growth-comparison": Scale,
  "mutual-fund-returns": ChartNoAxesCombined, xirr: Percent, "portfolio-xirr": BriefcaseBusiness, "fund-comparison": Scale, "regular-vs-direct": ArrowLeftRight, "equity-vs-debt": ChartPie, "mutual-fund-tax": ReceiptText, "capital-gains-tax": Landmark, "portfolio-rebalancing": SlidersHorizontal,
  "retirement-planning": ClipboardCheck, "home-purchase": KeyRound, "wealth-milestone": Flag, "financial-independence": Award, "emergency-fund": LifeBuoy, "human-life-value": UsersRound, "education-inflation": School,
};
