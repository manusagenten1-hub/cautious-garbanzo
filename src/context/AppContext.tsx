import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCurrentUser } from '../lib/auth';

export type ServiceCategory = 'Sistema Digital Completo' | 'Página de Vendas' | 'Página de Captura' | 'Otimização & Redesign' | 'Tráfego Pago';
export type ExpenseCategory = 'Ferramentas' | 'Infraestrutura' | 'Marketing' | 'Operacional' | 'Outros';
export type ExpenseType = 'Única' | 'Recorrente';
export type LeadStatus = 'Novo Lead' | 'Contato Iniciado' | 'Reunião Marcada' | 'Proposta Enviada' | 'Negociação' | 'Fechado' | 'Perdido';
export type ClientStatus = 'Ativo' | 'Cancelado';
export type CalendarEventType = 'Reunião' | 'Follow-up' | 'Tarefa interna';
export type EventPriority = 'Baixa' | 'Média' | 'Alta';
export type EventStatus = 'Pendente' | 'Concluído';

export interface ActivityLog {
  id: string;
  type: 'ADD_LEAD' | 'ADD_EVENT' | 'ADD_SALE' | 'ADD_CLIENT' | 'OTHER';
  memberId: string;
  memberName: string;
  description: string;
  date: string;
  value?: number;
}

export interface Commission {
  id: string;
  memberId: string;
  saleId: string;
  type: 'Fechamento' | 'Indicação';
  saleValue: number; // The base value used for calculation
  commissionValue: number;
  date: string;
  status: 'Pendente' | 'Pago';
  isRecurring: boolean;
}

export interface Sale {
  id: string;
  leadId?: string;
  category: ServiceCategory;
  businessType: string;
  companyName: string;
  ownerName: string;
  whatsapp: string;
  siteUrl: string;
  price: number; // Implantação
  mrr: number; // Recorrência
  date: string;
  responsibleId?: string;
  indicatorId?: string;
  createdBy?: string;
}

export interface Client {
  id: string;
  saleId: string;
  leadId?: string;
  companyName: string;
  ownerName: string;
  whatsapp: string;
  siteUrl: string;
  category: ServiceCategory;
  price: number;
  mrr: number;
  date: string;
  status: ClientStatus;
  createdBy?: string;
}

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  roles: string[];
  photoUrl: string;
  isPinned: boolean;
  token?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  type: CalendarEventType;
  date: string; // ISO String (Date + Time)
  leadId?: string;
  clientId?: string;
  memberId?: string;
  description?: string;
  priority?: EventPriority; // Mainly for Follow-up
  status: EventStatus;
  createdBy?: string;
}

export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: ExpenseCategory;
  description?: string;
  date: string;
  type: ExpenseType;
  isActive: boolean; // para recorrentes apenas
  createdBy?: string;
}

export type GoalType = 'Vendas' | 'Faturamento';
export type GoalPeriod = 'Semanal' | 'Mensal';

export interface Goal {
  id: string;
  type: GoalType;
  period: GoalPeriod;
  amount: number;
  date: string;
}

export interface AchievedGoal {
  id: string;
  goalId: string;
  goalType: GoalType;
  goalPeriod: GoalPeriod;
  amount: number;
  date: string;
  rewardText?: string; // Optional because failed goals don't have rewards
  periodKey: string;
  status: 'Batida' | 'Não Batida';
}

export interface Lead {
  id: string;
  name: string;
  companyName?: string;
  whatsapp: string;
  source: string;
  status: LeadStatus;
  notes?: string;
  date: string;
  createdBy?: string;
}

interface AppContextType {
  sales: Sale[];
  addSale: (sale: Omit<Sale, 'id' | 'date' | 'createdBy'>, commissions?: Omit<Commission, 'id' | 'date' | 'status' | 'saleId'>[]) => void;
  deleteSale: (id: string) => void;
  members: Member[];
  addMember: (member: Omit<Member, 'id' | 'token'>) => Member;
  updateMember: (id: string, updates: Partial<Omit<Member, 'id'>>) => void;
  togglePinMember: (id: string) => void;
  deleteMember: (id: string) => void;
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id' | 'date' | 'createdBy'>) => void;
  toggleExpenseStatus: (id: string) => void;
  deleteExpense: (id: string) => void;
  leads: Lead[];
  addLead: (lead: Omit<Lead, 'id' | 'date' | 'createdBy'>) => void;
  updateLead: (id: string, updates: Partial<Omit<Lead, 'id' | 'date' | 'createdBy'>>) => void;
  deleteLead: (id: string) => void;
  clients: Client[];
  updateClientStatus: (id: string, status: ClientStatus) => void;
  deleteClient: (id: string) => void;
  agendaEvents: CalendarEvent[];
  addAgendaEvent: (event: Omit<CalendarEvent, 'id' | 'status' | 'createdBy'>) => void;
  updateAgendaEventStatus: (id: string, status: EventStatus) => void;
  deleteAgendaEvent: (id: string) => void;
  commissions: Commission[];
  addCommission: (commission: Omit<Commission, 'id' | 'date' | 'status'>) => void;
  updateCommissionStatus: (id: string, status: 'Pendente' | 'Pago') => void;
  deleteCommission: (id: string) => void;
  activities: ActivityLog[];
  logActivity: (activity: Omit<ActivityLog, 'id' | 'date' | 'memberId' | 'memberName'>) => void;
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'date'>) => void;
  deleteGoal: (id: string) => void;
  achievedGoals: AchievedGoal[];
  deleteAchievedGoal: (id: string) => void;
  unlockedReward: AchievedGoal | null;
  setUnlockedReward: React.Dispatch<React.SetStateAction<AchievedGoal | null>>;
  dismissReward: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialSales: Sale[] = [];

const initialMembers: Member[] = [
  {
    id: 'm1',
    firstName: 'Lucas',
    lastName: 'Francisco',
    roles: ['CEO', 'Desenvolvedor Full Stack'],
    photoUrl: 'https://i.pravatar.cc/150?u=lucas',
    isPinned: true,
    token: '12131415-2026.CEO-01'
  }
];

const initialExpenses: Expense[] = [];

const initialLeads: Lead[] = [];

const initialClients: Client[] = [];

const initialAgendaEvents: CalendarEvent[] = [];

const initialCommissions: Commission[] = [];
const initialGoals: Goal[] = [];
const initialAchievedGoals: AchievedGoal[] = [];

export const REWARDS = [
  'Rodízio de pizza', 'Hambúrguer artesanal', 'Sushi night', 'Cinema juntos', 'Churrasco simples', 
  'Café + reunião descontraída', 'Noite de jogos/resenha', 'Passeio em grupo', 'Sessão de filmes/séries', 'Pedir comida e trabalhar ouvindo música',
  'Dia de descanso total', 'Meio período livre', 'Final de semana sem trabalho', 'Dia sem reuniões', 'Dia focado apenas em ideias leves',
  'Upgrade em equipamento', 'Investimento em ferramenta nova', 'Comprar plugin/ferramenta premium', 'Pequeno orçamento para tráfego pago', 'Guardar lucro para objetivo maior da agência'
];

const initialActivities: ActivityLog[] = [];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('nexora_sales_v2');
    return saved ? JSON.parse(saved) : initialSales;
  });

  const [members, setMembers] = useState<Member[]>(() => {
    const saved = localStorage.getItem('nexora_members_v2');
    if (saved) {
      let list = JSON.parse(saved);
      // Force Lucas CEO fixed token just in case
      return list.map((m: Member) => {
        if (m.id === 'm1' || m.firstName === 'Lucas') {
          return { ...m, token: '12131415-2026.CEO-01' };
        }
        return m;
      });
    }
    return initialMembers;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('nexora_expenses_v2');
    return saved ? JSON.parse(saved) : initialExpenses;
  });

  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem('nexora_leads_v2');
    return saved ? JSON.parse(saved) : initialLeads;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('nexora_clients_v2');
    const parsed = saved ? JSON.parse(saved) : initialClients;
    // Filter orphaned clients
    const validSaleIds = new Set(sales.map(s => s.id));
    return parsed.filter((c: Client) => !c.saleId || validSaleIds.has(c.saleId));
  });

  const [agendaEvents, setAgendaEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem('nexora_events_v2');
    return saved ? JSON.parse(saved) : initialAgendaEvents;
  });

  const [commissions, setCommissions] = useState<Commission[]>(() => {
    const saved = localStorage.getItem('nexora_commissions_v2');
    const parsed = saved ? JSON.parse(saved) : initialCommissions;
    // Filter orphaned commissions
    const validSaleIds = new Set(sales.map(s => s.id));
    return parsed.filter((c: Commission) => !c.saleId || validSaleIds.has(c.saleId));
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('nexora_goals_v2');
    return saved ? JSON.parse(saved) : initialGoals;
  });

  const [achievedGoals, setAchievedGoals] = useState<AchievedGoal[]>(() => {
    const saved = localStorage.getItem('nexora_achieved_goals_v2');
    return saved ? JSON.parse(saved) : initialAchievedGoals;
  });

  const [unlockedReward, setUnlockedReward] = useState<AchievedGoal | null>(null);

  const dismissReward = () => setUnlockedReward(null);

  const [activities, setActivities] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('nexora_activities_v2');
    return saved ? JSON.parse(saved) : initialActivities;
  });

  useEffect(() => {
    localStorage.setItem('nexora_goals_v2', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('nexora_achieved_goals_v2', JSON.stringify(achievedGoals));
  }, [achievedGoals]);

  useEffect(() => {
    localStorage.setItem('nexora_sales_v2', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('nexora_members_v2', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('nexora_expenses_v2', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('nexora_leads_v2', JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem('nexora_clients_v2', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('nexora_events_v2', JSON.stringify(agendaEvents));
  }, [agendaEvents]);

  useEffect(() => {
    localStorage.setItem('nexora_commissions_v2', JSON.stringify(commissions));
  }, [commissions]);

  useEffect(() => {
    localStorage.setItem('nexora_activities_v2', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    if (goals.length === 0) return;

    const now = new Date();
    const newAchievements: AchievedGoal[] = [];
    const expiredGoalIds: string[] = [];

    goals.forEach(goal => {
      const creationDate = new Date(goal.date);
      let startDate = new Date(creationDate);
      let endDate = new Date(creationDate);
      let periodKey = '';

      if (goal.period === 'Semanal') {
        const day = creationDate.getDay();
        const diffToMonday = creationDate.getDate() - day + (day === 0 ? -6 : 1);
        startDate = new Date(creationDate.setDate(diffToMonday));
        startDate.setHours(0, 0, 0, 0);

        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);
        
        const firstDayOfYear = new Date(startDate.getFullYear(), 0, 1);
        const pastDaysOfYear = (startDate.getTime() - firstDayOfYear.getTime()) / 86400000;
        const weekNum = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
        periodKey = `${startDate.getFullYear()}-W${weekNum}`;
      } else {
        startDate = new Date(creationDate.getFullYear(), creationDate.getMonth(), 1);
        startDate.setHours(0, 0, 0, 0);
        
        endDate = new Date(creationDate.getFullYear(), creationDate.getMonth() + 1, 0);
        endDate.setHours(23, 59, 59, 999);
        
        periodKey = `${startDate.getFullYear()}-${startDate.getMonth() + 1}`;
      }

      const filteredSales = sales.filter(s => {
         const d = new Date(s.date);
         return d >= startDate && d <= endDate;
      });

      let progressValue = 0;
      if (goal.type === 'Faturamento') {
        progressValue = filteredSales.reduce((acc, sale) => acc + (Number(sale.price) || 0) + (Number(sale.mrr) || 0), 0);
      } else {
        progressValue = filteredSales.length;
      }

      const percentage = (progressValue / goal.amount) * 100;
      const isExpired = now > endDate;

      if (percentage >= 100) {
        const alreadyAchieved = achievedGoals.some(ag => ag.goalId === goal.id && ag.periodKey === periodKey);
        
        if (!alreadyAchieved && !newAchievements.some(na => na.goalId === goal.id && na.periodKey === periodKey)) {
          const recentRewards = achievedGoals.map(ag => ag.rewardText).filter(Boolean) as string[];
          const recentRewardsLimited = recentRewards.slice(0, 5);
          const availableRewards = REWARDS.filter(r => !recentRewardsLimited.includes(r));
          const rewardText = availableRewards.length > 0 
            ? availableRewards[Math.floor(Math.random() * availableRewards.length)] 
            : REWARDS[Math.floor(Math.random() * REWARDS.length)];

          newAchievements.push({
            id: Math.random().toString(36).substr(2, 9),
            goalId: goal.id,
            goalType: goal.type,
            goalPeriod: goal.period,
            amount: goal.amount,
            date: new Date().toISOString(),
            rewardText,
            periodKey,
            status: 'Batida'
          });
        }
      } else if (isExpired) {
        const alreadyExpired = achievedGoals.some(ag => ag.goalId === goal.id && ag.periodKey === periodKey);
        
        if (!alreadyExpired && !newAchievements.some(na => na.goalId === goal.id && na.periodKey === periodKey)) {
          newAchievements.push({
            id: Math.random().toString(36).substr(2, 9),
            goalId: goal.id,
            goalType: goal.type,
            goalPeriod: goal.period,
            amount: progressValue, // Save how much they actually achieved
            date: new Date().toISOString(),
            periodKey,
            status: 'Não Batida'
          });
          expiredGoalIds.push(goal.id);
        }
      }
    });

    if (newAchievements.length > 0) {
      setAchievedGoals(prev => [...newAchievements.reverse(), ...prev]);
      
      const achievedGoalsNew = newAchievements.filter(a => a.status === 'Batida');
      if (achievedGoalsNew.length > 0) {
        setUnlockedReward(achievedGoalsNew[0]);
      }
      
      // Auto-delete goals that were achieved or expired
      const finishedGoalIds = newAchievements.map(a => a.goalId);
      setGoals(prev => prev.filter(g => !finishedGoalIds.includes(g.id)));
    }
  }, [sales, goals, achievedGoals]);

  const addGoal = (goalData: Omit<Goal, 'id' | 'date'>) => {
    const newGoal: Goal = {
      ...goalData,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString()
    };
    setGoals(prev => [newGoal, ...prev]);
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const deleteAchievedGoal = (id: string) => {
    setAchievedGoals(prev => prev.filter(g => g.id !== id));
  };

  const logActivity = (activity: Omit<ActivityLog, 'id' | 'date' | 'memberId' | 'memberName'>) => {
    const currentUser = getCurrentUser();
    if (!currentUser.id) return;
    const newActivity: ActivityLog = {
      ...activity,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      memberId: currentUser.id,
      memberName: currentUser.name
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  const addSale = (saleData: Omit<Sale, 'id' | 'date' | 'createdBy'>, saleCommissions?: Omit<Commission, 'id' | 'date' | 'status' | 'saleId'>[]) => {
    const newSaleId = Math.random().toString(36).substr(2, 9);
    const currentUser = getCurrentUser();
    const newSale: Sale = {
      ...saleData,
      id: newSaleId,
      date: new Date().toISOString(),
      createdBy: currentUser.id
    };
    setSales(prev => [newSale, ...prev]);

    if (saleData.leadId) {
      updateLead(saleData.leadId, { status: 'Fechado' });
    }

    const newClient: Client = {
      id: Math.random().toString(36).substr(2, 9),
      saleId: newSale.id,
      leadId: newSale.leadId,
      companyName: newSale.companyName,
      ownerName: newSale.ownerName,
      whatsapp: newSale.whatsapp,
      siteUrl: newSale.siteUrl,
      category: newSale.category,
      price: newSale.price,
      mrr: newSale.mrr,
      date: newSale.date,
      status: 'Ativo'
    };
    setClients(prev => [newClient, ...prev]);

    if (saleCommissions && saleCommissions.length > 0) {
      const generatedCommissions = saleCommissions.map(c => ({
        ...c,
        id: Math.random().toString(36).substr(2, 9),
        saleId: newSaleId,
        date: new Date().toISOString(),
        status: 'Pendente' as const
      }));
      setCommissions(prev => [...generatedCommissions, ...prev]);
    }

    logActivity({
      type: 'ADD_SALE',
      description: `${getCurrentUser().name} registrou uma nova venda para ${saleData.companyName} no valor de R$${saleData.price}`,
      value: saleData.price
    });
  };

  const deleteSale = (id: string) => {
    setSales(prev => prev.filter(s => s.id !== id));
    setCommissions(prev => prev.filter(c => c.saleId !== id));
    setClients(prev => prev.filter(c => c.saleId !== id));
  };

  const addMember = (memberData: Omit<Member, 'id' | 'token'>) => {
    const newMember: Member = {
      ...memberData,
      id: Math.random().toString(36).substr(2, 9),
      token: Math.random().toString(36).substr(2, 8).toUpperCase()
    };
    setMembers(prev => [...prev, newMember]);
    return newMember;
  };

  const updateMember = (id: string, updates: Partial<Omit<Member, 'id'>>) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const togglePinMember = (id: string) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, isPinned: !m.isPinned } : m));
  };

  const deleteMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const addExpense = (expenseData: Omit<Expense, 'id' | 'date' | 'createdBy'>) => {
    const currentUser = getCurrentUser();
    const newExpense: Expense = {
      ...expenseData,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      createdBy: currentUser.id
    };
    setExpenses(prev => [newExpense, ...prev]);
  };

  const toggleExpenseStatus = (id: string) => {
    setExpenses(prev => prev.map(e => (e.id === id ? { ...e, isActive: !e.isActive } : e)));
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const addLead = (leadData: Omit<Lead, 'id' | 'date' | 'createdBy'>) => {
    const currentUser = getCurrentUser();
    const newLead: Lead = {
      ...leadData,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      createdBy: currentUser.id
    };
    setLeads(prev => [newLead, ...prev]);

    logActivity({
      type: 'ADD_LEAD',
      description: `${getCurrentUser().name} adicionou um novo lead: ${leadData.name}`
    });
  };

  const updateLead = (id: string, updates: Partial<Omit<Lead, 'id' | 'date'>>) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
  };

  const deleteLead = (id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
  };

  const updateClientStatus = (id: string, status: ClientStatus) => {
    setClients(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const deleteClient = (id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
  };

  const addAgendaEvent = (eventData: Omit<CalendarEvent, 'id' | 'status' | 'createdBy'>) => {
    const currentUser = getCurrentUser();
    const newEvent: CalendarEvent = {
      ...eventData,
      id: Math.random().toString(36).substr(2, 9),
      status: 'Pendente',
      createdBy: currentUser.id
    };
    setAgendaEvents(prev => [...prev].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).concat(newEvent));
    
    // Automations for Lead Status
    if (eventData.leadId) {
      if (eventData.type === 'Reunião') {
        updateLead(eventData.leadId, { status: 'Reunião Marcada' });
      } else if (eventData.type === 'Follow-up') {
        updateLead(eventData.leadId, { status: 'Contato Iniciado' });
      }
    }

    logActivity({
      type: 'ADD_EVENT',
      description: `${getCurrentUser().name} marcou uma ${eventData.type}: ${eventData.title}`
    });
  };

  const updateAgendaEventStatus = (id: string, status: EventStatus) => {
    setAgendaEvents(prev => prev.map(e => e.id === id ? { ...e, status } : e));
  };

  const deleteAgendaEvent = (id: string) => {
    setAgendaEvents(prev => prev.filter(e => e.id !== id));
  };

  const addCommission = (commissionData: Omit<Commission, 'id' | 'date' | 'status'>) => {
    const newCommission: Commission = {
      ...commissionData,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      status: 'Pendente'
    };
    setCommissions(prev => [newCommission, ...prev]);
  };

  const updateCommissionStatus = (id: string, status: 'Pendente' | 'Pago') => {
    setCommissions(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const deleteCommission = (id: string) => {
    setCommissions(prev => prev.filter(c => c.id !== id));
  };

  return (
    <AppContext.Provider value={{
      sales, addSale, deleteSale,
      members, addMember, updateMember, togglePinMember, deleteMember,
      expenses, addExpense, toggleExpenseStatus, deleteExpense,
      leads, addLead, updateLead, deleteLead,
      clients, updateClientStatus, deleteClient,
      agendaEvents, addAgendaEvent, updateAgendaEventStatus, deleteAgendaEvent,
      commissions, addCommission, updateCommissionStatus, deleteCommission,
      goals, addGoal, deleteGoal,
      activities, logActivity,
      achievedGoals, deleteAchievedGoal, unlockedReward, setUnlockedReward, dismissReward
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
