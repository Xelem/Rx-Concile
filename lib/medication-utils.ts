import type { MappedMedicationRequest } from '@/components/MedicationList'

export interface DuplicateGroup {
    // Unique per warning, so dismissing one never hides another.
    id: string
    type: 'Exact' | 'Therapeutic'
    medications: MappedMedicationRequest[]
    // Medicine name for an exact duplicate, class name for a therapeutic one.
    matchKey: string
}

export interface UncheckedMedication {
    medication: MappedMedicationRequest
    reason: 'lookup-failed' | 'no-code' | 'no-class'
}

export function findDuplicates(
    meds: MappedMedicationRequest[],
): DuplicateGroup[] {
    const duplicates: DuplicateGroup[] = []

    const rxNormMap = new Map<string, MappedMedicationRequest[]>()
    meds.forEach(med => {
        if (med.rxNormCode) {
            const existing = rxNormMap.get(med.rxNormCode) || []
            rxNormMap.set(med.rxNormCode, [...existing, med])
        }
    })

    rxNormMap.forEach((group, code) => {
        if (group.length > 1) {
            duplicates.push({
                id: `exact:${code}`,
                type: 'Exact',
                medications: group,
                matchKey: group[0].name,
            })
        }
    })

    const classMap = new Map<string, MappedMedicationRequest[]>()

    meds.forEach(med => {
        med.drugClasses?.forEach(drugClass => {
            drugClass.classes.forEach(cls => {
                const key = cls.className
                const existing = classMap.get(key) || []

                if (!existing.find(m => m.id === med.id)) {
                    classMap.set(key, [...existing, med])
                }
            })
        })
    })

    classMap.forEach((group, className) => {
        // The same medicine twice is already reported as an exact duplicate.
        const distinctCodes = new Set(group.map(m => m.rxNormCode))
        if (distinctCodes.size > 1) {
            duplicates.push({
                id: `class:${className}`,
                type: 'Therapeutic',
                medications: group,
                matchKey: className,
            })
        }
    })

    return duplicates
}

// Medicines whose drug class is unknown, so "no warning" says nothing about them.
export function findUncheckedMeds(
    meds: MappedMedicationRequest[],
): UncheckedMedication[] {
    return meds.flatMap((medication): UncheckedMedication[] => {
        if (!medication.rxNormCode) return [{ medication, reason: 'no-code' }]

        const results = medication.drugClasses ?? []
        if (results.some(r => r.classes.length > 0)) return []

        const failed = results.length === 0 || results.some(r => r.lookupFailed)
        return [{ medication, reason: failed ? 'lookup-failed' : 'no-class' }]
    })
}
