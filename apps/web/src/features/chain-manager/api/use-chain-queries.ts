import { useQuery } from "@tanstack/react-query"
import { chainManagerStore } from "./chain-store"
import { chainManagerKeys } from "./keys"

export function useChainCompareQuery() {
  return useQuery({
    queryKey: chainManagerKeys.compare(),
    queryFn: () => chainManagerStore.getCompareData(),
    initialData: () => chainManagerStore.getCompareData(),
  })
}

export function useChainShortageQuery() {
  return useQuery({
    queryKey: chainManagerKeys.shortage(),
    queryFn: () => chainManagerStore.getShortageData(),
    initialData: () => chainManagerStore.getShortageData(),
  })
}

export function useChainStoresQuery() {
  return useQuery({
    queryKey: chainManagerKeys.stores(),
    queryFn: () => chainManagerStore.getStoreDetailData(),
    initialData: () => chainManagerStore.getStoreDetailData(),
  })
}

export function useChainShellQuery() {
  return useQuery({
    queryKey: chainManagerKeys.shell(),
    queryFn: () => chainManagerStore.getShellData(),
    initialData: () => chainManagerStore.getShellData(),
  })
}

export function useChainSpotAuditQuery() {
  return useQuery({
    queryKey: chainManagerKeys.spotAudit(),
    queryFn: () => chainManagerStore.getSpotAuditData(),
    initialData: () => chainManagerStore.getSpotAuditData(),
  })
}

export function useChainQualityQuery() {
  return useQuery({
    queryKey: chainManagerKeys.quality(),
    queryFn: () => chainManagerStore.getQualityData(),
    initialData: () => chainManagerStore.getQualityData(),
  })
}
