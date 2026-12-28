import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findDuplicates, findUncheckedMeds } from './medication-utils.ts'
import type { MappedMedicationRequest } from '@/components/MedicationList'

const med = (
    id: string,
    name: string,
    rxNormCode: string | undefined,
    className?: string,
    lookupFailed = false,
): MappedMedicationRequest => ({
    id,
    name,
    status: 'active',
    prescriber: 'Test',
    date: '2026-12-01',
    dosage: 'As directed',
    rxNormCode,
    drugClasses: rxNormCode
        ? [
              {
                  rxcui: rxNormCode,
                  classes: className ? [{ source: 'ATC', className }] : [],
                  fetchedAt: '2026-12-01T00:00:00Z',
                  lookupFailed,
              },
          ]
        : [],
})

const PROPIONIC = 'Propionic acid derivatives'

test('two medicines in the same class give one therapeutic warning', () => {
    const result = findDuplicates([
        med('1', 'Ibuprofen 600mg', '197806', PROPIONIC),
        med('2', 'Naproxen 220mg', '849574', PROPIONIC),
    ])
    assert.equal(result.length, 1)
    assert.equal(result[0].type, 'Therapeutic')
    assert.equal(result[0].matchKey, PROPIONIC)
})

test('medicines in different classes give no warning', () => {
    const result = findDuplicates([
        med('1', 'Ibuprofen 600mg', '197806', PROPIONIC),
        med('2', 'Paracetamol 325mg', '313782', 'Anilides'),
    ])
    assert.deepEqual(result, [])
})

test('the same medicine twice gives one exact warning', () => {
    const result = findDuplicates([
        med('1', 'Ibuprofen 600mg', '197806', PROPIONIC),
        med('2', 'Ibuprofen 600mg', '197806', PROPIONIC),
    ])
    assert.equal(result.length, 1)
    assert.equal(result[0].type, 'Exact')
    assert.equal(result[0].matchKey, 'Ibuprofen 600mg')
})

test('the same medicine twice still warns when the class lookup failed', () => {
    const result = findDuplicates([
        med('1', 'Ibuprofen 600mg', '197806', undefined, true),
        med('2', 'Ibuprofen 600mg', '197806', undefined, true),
    ])
    assert.deepEqual(
        result.map(d => d.type),
        ['Exact'],
    )
})

test('the same medicine twice still warns when it has no class result', () => {
    const a = med('1', 'Ibuprofen 600mg', '197806')
    const b = med('2', 'Ibuprofen 600mg', '197806')
    a.drugClasses = b.drugClasses = []
    assert.equal(findDuplicates([a, b]).length, 1)
})

test('every warning has its own id', () => {
    const result = findDuplicates([
        med('1', 'Ibuprofen 600mg', '197806', PROPIONIC),
        med('2', 'Ibuprofen 600mg', '197806', PROPIONIC),
        med('3', 'Naproxen 220mg', '849574', PROPIONIC),
    ])
    assert.equal(result.length, 2)
    assert.equal(new Set(result.map(d => d.id)).size, 2)
})

test('medicines that could not be checked are listed with the reason', () => {
    const result = findUncheckedMeds([
        med('1', 'Ibuprofen 600mg', '197806', PROPIONIC),
        med('2', 'Naproxen 220mg', '849574', undefined, true),
        med('3', 'Herbal tea', undefined),
        med('4', 'New medicine', '999', undefined),
    ])
    assert.deepEqual(
        result.map(u => [u.medication.id, u.reason]),
        [
            ['2', 'lookup-failed'],
            ['3', 'no-code'],
            ['4', 'no-class'],
        ],
    )
})
