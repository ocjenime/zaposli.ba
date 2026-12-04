import type { LucideIcon } from 'lucide-react';
import {
  Hammer, Wrench, Home, Car, PaintRoller, Zap, Droplet, Leaf,
  Briefcase, LayoutGrid, Ruler, Layers, Armchair, DoorOpen,
} from 'lucide-react';
import { getCategory, type Category } from './categories';

/**
 * 12 grupa kategorija po daibau.ba modelu.
 *
 * Slugovi kategorija se NIKAD ne mijenjaju: firme, poslovi i SEO stranice
 * vezuju slugove, pa su sve postojeće potkategorije samo svrstane - nijedna
 * nije obrisana niti preimenovana.
 */
export interface CategoryGroup {
  slug: string;
  title: string;
  sub: string;
  Icon: LucideIcon;
  slugs: string[];
}

export const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    slug: 'arhitektura',
    title: 'Arhitektura',
    sub: 'Projektovanje, dizajn, statika...',
    Icon: Ruler,
    slugs: ['projektovanje-i-arhitektura', 'dizajn-enterijera', 'dizajn-eksterijera', 'statika-i-nadzor', 'energetska-obnova'],
  },
  {
    slug: 'izgradnja',
    title: 'Izgradnja',
    sub: 'Zidanje, beton, iskopi...',
    Icon: Hammer,
    slugs: ['gradjevinarstvo', 'zidarski-radovi', 'tesarski-radovi', 'betoniranje-i-armatura', 'zemljani-radovi', 'rusenje'],
  },
  {
    slug: 'krov',
    title: 'Krov',
    sub: 'Pokrivanje, limarija, hidroizolacija...',
    Icon: Home,
    slugs: ['krovopokrivanje', 'limarski-radovi', 'hidroizolacija'],
  },
  {
    slug: 'prozori-vrata',
    title: 'Prozori i vrata',
    sub: 'PVC, drvena, staklo, bravarija...',
    Icon: DoorOpen,
    slugs: ['staklar', 'sigurnost'],
  },
  {
    slug: 'instalacije',
    title: 'Instalacije',
    sub: 'Električar, voda, grijanje, klima...',
    Icon: Zap,
    slugs: ['vodoinstalacije', 'elektroinstalacije', 'grijanje-i-hladjenje', 'plinske-instalacije', 'solarne-instalacije', 'kamin-i-peci', 'servis-aparata', 'tehnologija'],
  },
  {
    slug: 'moleraj-fasade',
    title: 'Moleraj i fasade',
    sub: 'Farbanje, gips, tapete, izolacija...',
    Icon: PaintRoller,
    slugs: ['molerski-radovi', 'masinsko-nabacivanje', 'gipsarski-radovi', 'zavrsni-radovi', 'tapetarski-radovi', 'izolacija'],
  },
  {
    slug: 'podovi-keramika',
    title: 'Podovi i keramika',
    sub: 'Pločice, parket, estrih, kamen...',
    Icon: Layers,
    slugs: ['podovi', 'keramicarski-radovi', 'kamen-i-poplocavanje', 'tlakovi-estrih'],
  },
  {
    slug: 'namjestaj-interijer',
    title: 'Namještaj i interijer',
    sub: 'Stolarija, kuhinje, kupatila...',
    Icon: Armchair,
    slugs: ['stolarija', 'kuhinje-po-mjeri', 'kupatila-kljuc-u-ruke', 'adaptacije'],
  },
  {
    slug: 'vrt-okolina',
    title: 'Vrt i okolina',
    sub: 'Bašta, ograde, bazeni, terase...',
    Icon: Leaf,
    slugs: ['vrtlarstvo', 'pergole-nadstresnice-tende', 'bazeni-i-fontane', 'poplocavanje-dvorista-i-terasa', 'rusenje-stabala-drvoreda', 'ograde'],
  },
  {
    slug: 'odrzavanje-selidbe',
    title: 'Održavanje i selidbe',
    sub: 'Čišćenje, dimnjak, prevoz, popravke...',
    Icon: Wrench,
    slugs: ['ciscenje', 'pranje-fasada-i-krovova', 'dimnjacar', 'odrzavanje-zgrada', 'selidbe', 'auto-usluge'],
  },
  {
    slug: 'konstrukcije-metal',
    title: 'Konstrukcije i metal',
    sub: 'Zavarivanje, metalne konstrukcije...',
    Icon: Briefcase,
    slugs: ['varilac'],
  },
  {
    slug: 'ostalo',
    title: 'Ostalo',
    sub: 'Hitne intervencije, tekstil, usluge...',
    Icon: LayoutGrid,
    slugs: ['ostale-usluge', 'hitne-intervencije', 'krojenje-sivenje', 'tekstilne-usluge'],
  },
];

/** Riješene potkategorije grupe (postojećim imenima, nepoznati slugovi se preskaču). */
export function getGroupCategories(group: CategoryGroup): Category[] {
  return group.slugs
    .map((slug) => getCategory(slug))
    .filter((c): c is Category => Boolean(c));
}

/** Indeks grupe koja sadrži kategoriju sa datim slugom (za prefill/selekciju). */
export function findGroupIndexForSlug(slug: string): number | null {
  const idx = CATEGORY_GROUPS.findIndex((g) => g.slugs.includes(slug));
  return idx >= 0 ? idx : null;
}
