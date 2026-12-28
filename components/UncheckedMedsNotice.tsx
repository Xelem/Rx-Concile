import { SearchX } from 'lucide-react'
import type { UncheckedMedication } from '@/lib/medication-utils'

const REASONS: Record<UncheckedMedication['reason'], string> = {
    'lookup-failed': 'the drug class lookup failed',
    'no-code': 'no RxNorm code on the prescription',
    'no-class': 'RxNav has no drug class for it',
}

interface UncheckedMedsNoticeProps {
    unchecked: UncheckedMedication[]
}

export default function UncheckedMedsNotice({
    unchecked,
}: UncheckedMedsNoticeProps) {
    if (unchecked.length === 0) return null

    const lookupFailed = unchecked.some(u => u.reason === 'lookup-failed')

    return (
        <div
            role="alert"
            className="mb-8 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg shadow-sm p-6"
        >
            <div className="flex items-start gap-4">
                <div className="p-2 bg-amber-100 rounded-full shrink-0">
                    <SearchX className="h-6 w-6 text-amber-700" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-amber-900 mb-1">
                        Duplicate check incomplete
                    </h3>
                    <p className="text-amber-800 mb-2">
                        These medicines could not be checked against others in
                        the same drug class. No warning does not mean no
                        problem.
                        {lookupFailed && ' Reload the page to try again.'}
                    </p>
                    <ul className="list-disc pl-5 text-amber-900">
                        {unchecked.map(({ medication, reason }, idx) => (
                            <li key={medication.id || idx}>
                                <span className="font-medium">
                                    {medication.name}
                                </span>
                                : {REASONS[reason]}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    )
}
