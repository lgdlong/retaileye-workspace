import { useQuery } from "@tanstack/react-query"
import { chainManagerStore } from "./chain-store"
import { chainManagerKeys } from "./keys"

export function useChainCompareQuery() {
  return useQuery({
    queryKey: chainManagerKeys.compare(),
    queryFn: () => chainManagerStore.getCompareData(),
  })
}

export function useChainShortageQuery() {
  return useQuery({
    queryKey: chainManagerKeys.shortage(),
    queryFn: () => chainManagerStore.getShortageData(),
  })
}

export function useChainStoresQuery() {
  return useQuery({
    queryKey: chainManagerKeys.stores(),
    queryFn: () => ({
      stores: chainManagerStore.getStores(),
      targets: chainManagerStore.getTargets(),
    }),
  })
}

export function useChainSpotAuditQuery() {
  return useQuery({
    queryKey: chainManagerKeys.spotAudit(),
    queryFn: () => chainManagerStore.getSpotAuditData(),
  })
}

export function useChainQualityQuery() {
  return useQuery({
    queryKey: chainManagerKeys.quality(),
    queryFn: () => chainManagerStore.getQualityData(),
  })
}
