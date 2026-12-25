import type { Planet } from '../../../src/astro/constants';
import type { LifeTopic } from '../../../src/oracle/intent';

export const TOPIC_CONFIG: Record<LifeTopic, { houses: number[]; karakas: Planet[] }>;
