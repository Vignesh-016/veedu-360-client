CREATE OR REPLACE FUNCTION public.get_my_transactions_customer(
    p_offset INTEGER DEFAULT 0,
    p_limit INTEGER DEFAULT 10
) RETURNS TABLE (
    transaction_id UUID,
    plan_id UUID,
    plan_name TEXT,
    amount DECIMAL,
    status TEXT,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    error_message TEXT,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    total_count BIGINT,
    paid_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    credits_purchased INTEGER,
    credits_remaining INTEGER
) AS $$
DECLARE
    v_current_user_id UUID := auth.uid();
BEGIN
    IF v_current_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required.';
    END IF;

    RETURN QUERY
    WITH user_transactions AS (
        SELECT
            t.transaction_id,
            t.plan_id,
            vp.name AS plan_name_val,
            t.amount,
            CASE
                WHEN t.status = 'paid'
                    AND t.expires_at IS NOT NULL
                    AND t.expires_at <= CURRENT_TIMESTAMP
                    AND COALESCE(t.credits_remaining, 0) > 0
                THEN 'expired'
                ELSE t.status
            END AS status_val,
            t.razorpay_order_id,
            t.razorpay_payment_id,
            t.error_message,
            t.created_at,
            t.updated_at,
            t.paid_at,
            t.expires_at,
            t.credits_purchased,
            t.credits_remaining
        FROM public.transactions AS t
        LEFT JOIN public.visit_plans AS vp ON vp.plan_id = t.plan_id
        WHERE t.user_id = v_current_user_id
    ), counted AS (
        SELECT ut.*, COUNT(*) OVER () AS total_rows
        FROM user_transactions AS ut
    )
    SELECT
        c.transaction_id,
        c.plan_id,
        c.plan_name_val,
        c.amount,
        c.status_val,
        c.razorpay_order_id,
        c.razorpay_payment_id,
        c.error_message,
        c.created_at,
        c.updated_at,
        c.total_rows,
        c.paid_at,
        c.expires_at,
        c.credits_purchased,
        c.credits_remaining
    FROM counted AS c
    ORDER BY c.created_at DESC, c.transaction_id DESC
    OFFSET GREATEST(COALESCE(p_offset, 0), 0)
    LIMIT GREATEST(COALESCE(p_limit, 10), 1);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE
SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION public.get_my_transactions_customer(INTEGER, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_transactions_customer(INTEGER, INTEGER) TO authenticated;

NOTIFY pgrst, 'reload schema';
