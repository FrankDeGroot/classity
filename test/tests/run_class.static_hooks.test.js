import assert from 'assert/strict'
import { runClass } from '../../lib/runners.js'

const setupError = new Error('setup failed')
const cleanupError = new Error('cleanup failed')
const calls = []

await assert.rejects(runClass(class {
	static async before() {
		calls.push('before')
		throw setupError
	}
	test() {
		calls.push('test')
	}
	static after() {
		calls.push('after')
		throw cleanupError
	}
}), error => {
	assert.ok(error instanceof AggregateError)
	assert.deepEqual(error.errors, [setupError, cleanupError])
	return true
})
assert.deepEqual(calls, ['before', 'after'])

await assert.rejects(runClass(class {
	static before() { throw setupError }
}), error => error === setupError)

await assert.rejects(runClass(class {
	static async after() { throw cleanupError }
}), error => error === cleanupError)
