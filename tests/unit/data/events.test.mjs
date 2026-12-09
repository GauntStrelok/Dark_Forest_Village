import test from 'node:test';
import assert from 'node:assert/strict';
import { fields, text } from '../../helpers/structure.mjs';
import { resources } from '../../../js/data/resources.js';
import { createEvents } from '../../../js/data/events.js';

function unusedService() { assert.fail('Creating the catalog must not access runtime services'); }
const services = {
  getPlayer: unusedService, hasCondition: unusedService,
  modifyNegativeEventPercentage: unusedService, avoidDetectionRoll: unusedService,
  isPeasant: unusedService, createCitizen: unusedService, getBuildings: unusedService
};

test('events and choices expose the documented fields', () => {
  const events = createEvents(services);
  assert.ok(Object.keys(events).length > 0);
  for (const [id, event] of Object.entries(events)) {
    fields(event, ['isEligible', 'percentage', 'name', 'description', 'onSelected', 'options'],
      ['percentage', 'name', 'description', 'options'], id);
    text(event.name, id);
    text(event.description, id);
    for (const key of ['isEligible', 'onSelected']) {
      if (key in event) assert.equal(typeof event[key], 'function', `${id}.${key}`);
    }
    if (typeof event.percentage !== 'function') {
      assert.ok(Number.isFinite(event.percentage) && event.percentage >= 0 && event.percentage <= 100, id);
    }
    assert.ok(Array.isArray(event.options) && event.options.length > 0, id);
    for (const option of event.options) {
      fields(option, ['isAvailable', 'text', 'resourceEffects', 'resultText', 'result'], ['text'], id);
      text(option.text, id);
      if ('resourceEffects' in option) {
        assert.ok(!('resultText' in option) && !('result' in option), `${id}: resource effects replace custom text and result`);
        assert.ok(option.resourceEffects && typeof option.resourceEffects === 'object' && !Array.isArray(option.resourceEffects), id);
        assert.ok(Object.keys(option.resourceEffects).length > 0, id);
        for (const [resource, amount] of Object.entries(option.resourceEffects)) {
          assert.ok(Object.hasOwn(resources, resource), `${id}: unknown resource ${resource}`);
          text(resources[resource].class, `${id}: resource icon`);
          assert.ok(Number.isFinite(amount) && amount !== 0, `${id}: signed nonzero resource amount`);
        }
      } else {
        text(option.resultText, id);
        assert.equal(typeof option.result, 'function', id);
      }
      if ('isAvailable' in option) assert.equal(typeof option.isAvailable, 'function', id);
    }
  }
});

test('event catalogs are independent and callbacks use explicitly supplied live state', () => {
  let player = { year: 1, temporary_flags: {}, resources: { wheat: 9 } };
  const events = createEvents({ ...services, getPlayer: () => player, hasCondition: () => false });
  const other = createEvents(services);
  events.stealing_science.options[0].resourceEffects.science = 99;
  assert.equal(other.stealing_science.options[0].resourceEffects.science, 6);
  assert.equal(events.weary_traveller.isEligible(), false);
  player = { year: 10, temporary_flags: {}, resources: { wheat: 5 },
    add_resource(id, amount) { this.resources[id] += amount; } };
  assert.equal(events.weary_traveller.isEligible(), true);
  events.venture_trader.onSelected();
  assert.equal(player.temporary_flags.venture_trader_happened, true);
  events.famine.options[0].result();
  assert.equal(player.resources.wheat, 2);
});
