'use client';

import { useEffect, useState } from 'react';
import { NoPlan } from '@/components/plan/NoPlan';
import { ShoppingList } from '@/components/plan/ShoppingList';
import { WeekPlan } from '@/components/plan/WeekPlan';
import { Alert } from '@/components/ui/Alert';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataState } from '@/components/ui/DataState';
import { Notice } from '@/components/ui/Notice';
import { PageHeader } from '@/components/ui/PageHeader';
import { TabBar, tabId } from '@/components/ui/TabBar';
import { hasAllGoals } from '@/lib/macros';
import { errorMessage } from '@/stores/create-resource-store';
import { useMacrosStore } from '@/stores/macros-store';
import { useMealPlanStore } from '@/stores/meal-plan-store';

const TABS = ['Mi plan', 'Lista de compras'] as const;
type Tab = (typeof TABS)[number];

export default function MealPlanPage() {
  const { plan, status, error, load, generate } = useMealPlanStore();
  const macros = useMacrosStore();
  const loadGoals = macros.load;

  const [tab, setTab] = useState<Tab>('Mi plan');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    void load();
    void loadGoals();
  }, [load, loadGoals]);

  // Solo se avisa cuando las metas ya llegaron: si no se pudieron leer, la API decide
  const goalsMissing = macros.status === 'ready' && !hasAllGoals(macros.goals);

  const run = async () => {
    setBusy(true);
    setMessage(null);
    setActionError(null);
    try {
      await generate();
      setMessage('Tu plan de la semana está listo.');
    } catch (cause) {
      setActionError(errorMessage(cause));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Plan semanal"
        description="Cuatro comidas por día, armadas para tus metas."
      />
      {actionError && <Alert message={actionError} />}
      {message && <Notice message={message} />}
      <DataState
        status={status}
        error={error}
        isEmpty={status !== 'ready'}
        emptyTitle="Sin plan"
        emptyDescription="Todavía no hay un plan para esta semana."
        onRetry={() => void load()}
      >
        {plan ? (
          <>
            <TabBar
              label="Secciones del plan"
              tabs={TABS}
              selected={tab}
              onSelect={setTab}
            />
            <div role="tabpanel" id="panel" aria-labelledby={tabId(tab)}>
              {tab === 'Mi plan' ? (
                <WeekPlan
                  plan={plan}
                  goals={macros.goals}
                  onRegenerate={() => setConfirming(true)}
                />
              ) : (
                <ShoppingList />
              )}
            </div>
          </>
        ) : (
          <NoPlan
            goalsMissing={goalsMissing}
            loading={busy}
            onGenerate={() => void run()}
          />
        )}
      </DataState>
      {confirming && (
        <ConfirmDialog
          title="¿Reemplazar tu plan?"
          description="Armaremos un plan nuevo para esta semana y el actual se perderá."
          confirmLabel="Generar de nuevo"
          loading={busy}
          onConfirm={() => void run()}
          onCancel={() => setConfirming(false)}
        />
      )}
    </>
  );
}
