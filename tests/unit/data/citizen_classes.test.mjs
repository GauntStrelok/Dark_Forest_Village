import test from 'node:test';
import assert from 'node:assert/strict';
import { citizen_classes } from '../../../js/data/citizen_classes.js';
import { resources } from '../../../js/data/resources.js';
import { fields, record, text, amounts } from '../../helpers/structure.mjs';

test('every citizen class has a name and valid optional extra upkeep', () => {
  record(citizen_classes, 'citizen_classes');
  assert.ok(Object.hasOwn(citizen_classes, 'peasant'), 'default class must exist');
  for (const [id, definition] of Object.entries(citizen_classes)) {
    assert.match(id, /^[a-z][a-z0-9_]*$/);
    fields(definition, ['name', 'upkeep'], ['name'], id);
    text(definition.name, `${id}.name`);
    if ('upkeep' in definition) amounts(definition.upkeep, resources, `${id}.upkeep`);
  }
});
