// Compile-only checks: an unused @ts-expect-error fails typecheck if these
// mistakes ever stop being detected. This file is not served or executed.
import { RESOURCE, resources } from '../../js/data/resources.js';

/** @type {import('../../js/data/resources.js').ResourceId} */
const validId = RESOURCE.WHEAT;
resources[validId];

// @ts-expect-error Misspelled resource constants must be rejected.
RESOURCE.WHEATT;

/** @type {import('../../js/data/resources.js').ResourceId} */
// @ts-expect-error Arbitrary strings are not valid resource IDs.
const invalidId = 'wheatt';

/** @type {import('../../js/data/resources.js').ResourceAmounts} */
const validCost = { [RESOURCE.WHEAT]: 20, [RESOURCE.WOOD]: 5 };

/** @type {import('../../js/data/resources.js').ResourceAmounts} */
// @ts-expect-error Cost dictionaries cannot use unknown resource keys.
const invalidCost = { wheatt: 20 };

// @ts-expect-error Resource IDs are immutable.
RESOURCE.WHEAT = 'wood';
