import { blockContent, simpleText } from "./objects/blockContent";
import {
  beforeAfter,
  deviceMockup,
  imageBlock,
  imagePair,
  quoteBlock,
  textBlock,
  videoBlock,
} from "./objects/caseBlocks";
import { figure, media, seo, stat } from "./objects/media";
import { caseStudy } from "./documents/caseStudy";
import { service } from "./documents/service";
import { client, teamMember, testimonial } from "./documents/people";
import { article, beazifyProduct, faq } from "./documents/content";
import { siteSettings } from "./documents/siteSettings";
import { jobRole } from "./documents/jobRole";

export const schemaTypes = [
  // objects
  blockContent,
  simpleText,
  figure,
  media,
  seo,
  stat,
  imageBlock,
  imagePair,
  videoBlock,
  deviceMockup,
  beforeAfter,
  quoteBlock,
  textBlock,
  // documents
  siteSettings,
  caseStudy,
  service,
  teamMember,
  client,
  testimonial,
  article,
  faq,
  beazifyProduct,
  jobRole,
];

export const SINGLETONS = ["siteSettings"] as const;
