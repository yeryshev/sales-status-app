import { rtkApi } from '@/shared/api/rtkApi';
import { OutboundManagerData } from '../model/types/outboundManager';

const outboundDataApi = rtkApi.injectEndpoints({
  endpoints: (build) => ({
    getOutboundManagersData: build.query<OutboundManagerData[], void>({
      query: () => ({
        url: '/outbound/managers-data',
        method: 'GET',
      }),
      transformResponse: (response: OutboundManagerData[] | null) => response || [],
    }),
  }),
});

export const { useGetOutboundManagersDataQuery } = outboundDataApi;
