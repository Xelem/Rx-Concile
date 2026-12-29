import { afterEach, mock, test } from 'node:test'
import assert from 'node:assert/strict'
import { RxNavService } from './rxnav.ts'

const service = RxNavService.getInstance()

const atc = (rxcui: string, tty: string, className: string) => ({
    minConcept: { rxcui, tty },
    rxclassMinConceptItem: { className, classType: 'ATC1-4' },
})

const respondWith = (rxclassDrugInfo: object[]) =>
    mock.method(globalThis, 'fetch', async () =>
        Response.json({ rxclassDrugInfoList: { rxclassDrugInfo } }),
    )

const classNames = async (code: string) => {
    const [result] = await service.getDrugClasses([code])
    return result.classes.map(c => c.className)
}

afterEach(() => mock.restoreAll())

test('a failed lookup is reported, not hidden, and is tried again', async () => {
    mock.method(console, 'error', () => {})
    mock.method(globalThis, 'fetch', async () => {
        throw new Error('network down')
    })
    const [failed] = await service.getDrugClasses(['849574'])
    assert.equal(failed.lookupFailed, true)
    assert.deepEqual(failed.classes, [])

    mock.restoreAll()
    respondWith([atc('849574', 'SCD', 'Propionic acid derivatives')])
    const [retried] = await service.getDrugClasses(['849574'])
    assert.equal(retried.lookupFailed, undefined)
    assert.equal(retried.classes.length, 1)
})

test('a server error counts as a failed lookup', async () => {
    mock.method(console, 'error', () => {})
    mock.method(
        globalThis,
        'fetch',
        async () => new Response('', { status: 503 }),
    )
    const [result] = await service.getDrugClasses(['197806'])
    assert.equal(result.lookupFailed, true)
})

test('a medicine without a class is not a failed lookup', async () => {
    mock.method(globalThis, 'fetch', async () => Response.json({}))
    const [result] = await service.getDrugClasses(['1'])
    assert.equal(result.lookupFailed, undefined)
    assert.deepEqual(result.classes, [])
})

// The next two use the order in which RxNav really returns these entries.
test('atorvastatin is a statin, not a combination product', async () => {
    respondWith([
        atc('1422085', 'MIN', 'Combinations of various lipid modifying agents'),
        atc('83367', 'IN', 'HMG CoA reductase inhibitors'),
    ])
    assert.deepEqual(await classNames('83367'), ['HMG CoA reductase inhibitors'])
})

test('hydrochlorothiazide uses its ingredient, not an ARB combination', async () => {
    respondWith([
        atc(
            '1000001',
            'SCD',
            'Angiotensin II receptor blockers (ARBs), other combinations',
        ),
        atc('5487', 'IN', 'Thiazides, plain'),
    ])
    assert.deepEqual(await classNames('316049'), ['Thiazides, plain'])
})
