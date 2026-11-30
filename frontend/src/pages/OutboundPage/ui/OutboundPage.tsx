import Container from '@mui/material/Container';
import { Layout } from '@/widgets/Layout';
import { memo } from 'react';
import { OutboundTablesBox } from '@/widgets/OutboundTablesBox';
import { PageWrapper } from '@/shared/ui/PageWrapper';

const OutboundPage = memo(() => {
  return (
    <Layout>
      <PageWrapper data-testid={'outbound-page'}>
        <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
          <OutboundTablesBox />
        </Container>
      </PageWrapper>
    </Layout>
  );
});

export default OutboundPage;
