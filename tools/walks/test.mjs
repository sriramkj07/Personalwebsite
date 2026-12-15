import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const adds=vm.runInNewContext(readFileSync(new URL('coverage.js',import.meta.url),'utf8')+'\naddsGround')
const a=[-122.42,37.78],b=[-122.42,37.79],known=[[a,b]]
assert(!adds([[b,a]],known))
assert(!adds([[[-122.4201,37.78],[-122.4201,37.79]]],known))
assert(adds([[b,a,[-122.421,37.78]]],known))
assert(adds([[a,[-122.421,37.785],b]],known))
assert(adds([[a,b]],[]))
