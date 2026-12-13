import { useCallback, useReducer } from "react";
import type { Incident } from "../types";

type IncidentActions =
  | { type: "ADD_INCIDENT"; payload: { title: string } }
  | { type: "ACK_INCIDENT"; payload: { id: string } }
  | { type: "CLEAR_ACK" };

const reducer = (state: Incident[], action: IncidentActions) => {
  if (action.type === "ADD_INCIDENT") {
    return [
      {
        title: action.payload.title,
        id: "INC-" + Date.now(),
        severity: "warning",
        service: "manual-ops",
        acknowledged: false,
      } as const,
      ...state,
    ];
  }

  if (action.type === "ACK_INCIDENT") {
    return state.map((item) => {
      if (item.id === action.payload.id) {
        return { ...item, acknowledged: !item.acknowledged };
      }
      return item;
    });
  }

  if (action.type === "CLEAR_ACK") {
    return state.filter((item) => {
      if (item.acknowledged) return;
      return item;
    });
  }

  return state;
};

export const useIncidentsReducer = (initialIncidents: Incident[]) => {
  const [incidents, dispatch] = useReducer(reducer, initialIncidents);

  const addIncident = (title: string) => {
    console.log(title, "reducer");
    dispatch({ type: "ADD_INCIDENT", payload: { title } });
  };

  const toggleAckIncident = useCallback((id: string) => {
    dispatch({ type: "ACK_INCIDENT", payload: { id } });
  }, []);

  const clearAcknowledged = () => {
    dispatch({ type: "CLEAR_ACK" });
  };

  return {
    incidents,
    addIncident,
    toggleAckIncident,
    clearAcknowledged,
  };
};
