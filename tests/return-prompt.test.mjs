import test from 'node:test';
import assert from 'node:assert/strict';
import {returnPromptMeasurement} from '../src/lib/siteAnalytics.mjs';

test('return prompt measurement is bounded to weekly reports',()=>{
 assert.deepEqual(returnPromptMeasurement('/reports/weekly/2026-12-05'),{name:'return_prompt_click',params:{prompt_id:'validated-report-return-prompt-v1',report_path:'/reports/weekly/2026-12-05/'}});
 assert.equal(returnPromptMeasurement('/reports/'),null);
});
