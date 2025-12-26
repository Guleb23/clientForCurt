import React from 'react';
import {
    X,
    Calendar,
    FileText,
    User,
    Building,
    Link as LinkIcon,
    Clock,
    Award,
    StickyNote
} from 'lucide-react';

const InfoAboutCase = ({ isOpen, onClose, caseData }) => {
    if (!isOpen || !caseData) return null;

    const formatDate = (dateString) => {
        if (!dateString || dateString === '1111-11-11T00:00:00Z') return 'Не указана';
        return new Date(dateString).toLocaleDateString('ru-RU');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-4xl max-h-[85vh] bg-white rounded-xl shadow-2xl overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                        <FileText size={20} />
                        Дело № {caseData.nomerOfCase}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-gray-200 transition"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(85vh-64px)]">

                    {/* Основная информация */}
                    <Section title="Основная информация" icon={<Building size={16} />}>
                        <Info label="Суд" value={caseData.nameOfCurt} />
                        <Info label="Номер дела" value={caseData.nomerOfCase} />
                        <Info label="Примечание" value={caseData.notes || '—'} />
                    </Section>

                    {/* Стороны */}
                    <Section title="Стороны по делу" icon={<User size={16} />}>
                        <Info label="Истец" value={caseData.applicant} />
                        <Info label="Ответчик" value={caseData.defendant} />
                        <Info label="Третьи лица" value={caseData.third || '—'} />
                        <Info label="Предмет спора" value={caseData.reason} />
                    </Section>

                    {/* 1 инстанция */}
                    <Section title="Судебное заседание" icon={<Calendar size={16} />}>
                        <Info label="Дата заседания" value={formatDate(caseData.dateOfCurt)} />
                        <Info label="Решение суда" value={caseData.resultOfCurt || '—'} />
                        <Info label="Дата решения" value={formatDate(caseData.dateOfResult)} />
                    </Section>

                    {/* Инстанции */}
                    <Section
                        title={`Инстанции (${caseData.curtInstances?.length || 0})`}
                        icon={<Clock size={16} />}
                    >
                        {caseData.curtInstances && caseData.curtInstances.length > 0 ? (
                            <div className="space-y-4">
                                {caseData.curtInstances.map((inst, idx) => (
                                    <div
                                        key={inst.id}
                                        className="border rounded-lg p-4 bg-gray-50"
                                    >
                                        <div className="font-semibold text-gray-800 mb-2">
                                            {inst.name !== 'Верховный суд' && `${idx + 1}. `}
                                            {inst.name}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-700">
                                            {inst.nameOfCurt && <Info label="Суд" value={inst.nameOfCurt} />}
                                            {inst.employee && <Info label="Ответственный" value={inst.employee} />}
                                            {inst.dateOfSession && (
                                                <Info
                                                    label="Дата заседания"
                                                    value={formatDate(inst.dateOfSession)}
                                                />
                                            )}
                                            {inst.resultOfIstance && (
                                                <Info label="Решение" value={inst.resultOfIstance} />
                                            )}
                                            {inst.dateOfResult && (
                                                <Info
                                                    label="Дата решения"
                                                    value={formatDate(inst.dateOfResult)}
                                                />
                                            )}
                                            {inst.report && (
                                                <Info label="Жалоба" value={inst.report} />
                                            )}
                                            {inst.link && (
                                                <div className="flex items-center gap-2">
                                                    <LinkIcon size={14} />
                                                    <a
                                                        href={inst.link}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-600 hover:underline"
                                                    >
                                                        Перейти по ссылке
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center text-gray-500 py-6">
                                <Clock size={28} className="mb-2 opacity-50" />
                                Заседаний по делу пока не было
                            </div>
                        )}
                    </Section>
                </div>
            </div>
        </div>
    );
};


const Section = ({ title, icon, children }) => (
    <div className="border-b pb-4">
        <h3 className="flex items-center gap-2 text-md font-semibold text-gray-800 mb-3">
            {icon}
            {title}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {children}
        </div>
    </div>
);

const Info = ({ label, value }) => (
    <div className="bg-white border rounded-lg px-3 py-2 text-sm">
        <span className="text-gray-500">{label}:</span>{' '}
        <span className="font-medium text-gray-800">{value}</span>
    </div>
);

export default InfoAboutCase;
