DO $$ BEGIN
 CREATE TYPE "public"."motivingo_point_action" AS ENUM('course_completed', 'quiz_completed');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "public"."motivingo_reward_claim_status" AS ENUM('pending_decision', 'claimed', 'skipped');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "motivingo_editions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"name" text NOT NULL,
	"start_date" timestamp(3) with time zone NOT NULL,
	"end_date" timestamp(3) with time zone NOT NULL,
	"tenant_id" uuid DEFAULT current_setting('app.tenant_id', true)::uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "motivingo_forum_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"user_id" uuid NOT NULL,
	"transaction_id" uuid NOT NULL,
	"content" text NOT NULL,
	"tenant_id" uuid DEFAULT current_setting('app.tenant_id', true)::uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "motivingo_point_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"user_id" uuid NOT NULL,
	"edition_id" uuid NOT NULL,
	"action" "motivingo_point_action" NOT NULL,
	"points" integer NOT NULL,
	"source_id" uuid NOT NULL,
	"source_title" text NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"tenant_id" uuid DEFAULT current_setting('app.tenant_id', true)::uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "motivingo_reward_claims" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"user_id" uuid NOT NULL,
	"edition_id" uuid NOT NULL,
	"reward_id" uuid NOT NULL,
	"status" "motivingo_reward_claim_status" NOT NULL,
	"tenant_id" uuid DEFAULT current_setting('app.tenant_id', true)::uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "motivingo_rewards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"edition_id" uuid NOT NULL,
	"name" text NOT NULL,
	"image_url" varchar(500),
	"points_threshold" integer NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"tenant_id" uuid DEFAULT current_setting('app.tenant_id', true)::uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "motivingo_user_points" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"user_id" uuid NOT NULL,
	"edition_id" uuid NOT NULL,
	"total_points" integer DEFAULT 0 NOT NULL,
	"tenant_id" uuid DEFAULT current_setting('app.tenant_id', true)::uuid NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_editions" ADD CONSTRAINT "motivingo_editions_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_forum_comments" ADD CONSTRAINT "motivingo_forum_comments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_forum_comments" ADD CONSTRAINT "motivingo_forum_comments_transaction_id_motivingo_point_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."motivingo_point_transactions"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_forum_comments" ADD CONSTRAINT "motivingo_forum_comments_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_point_transactions" ADD CONSTRAINT "motivingo_point_transactions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_point_transactions" ADD CONSTRAINT "motivingo_point_transactions_edition_id_motivingo_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."motivingo_editions"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_point_transactions" ADD CONSTRAINT "motivingo_point_transactions_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_reward_claims" ADD CONSTRAINT "motivingo_reward_claims_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_reward_claims" ADD CONSTRAINT "motivingo_reward_claims_edition_id_motivingo_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."motivingo_editions"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_reward_claims" ADD CONSTRAINT "motivingo_reward_claims_reward_id_motivingo_rewards_id_fk" FOREIGN KEY ("reward_id") REFERENCES "public"."motivingo_rewards"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_reward_claims" ADD CONSTRAINT "motivingo_reward_claims_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_rewards" ADD CONSTRAINT "motivingo_rewards_edition_id_motivingo_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."motivingo_editions"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_rewards" ADD CONSTRAINT "motivingo_rewards_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_user_points" ADD CONSTRAINT "motivingo_user_points_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_user_points" ADD CONSTRAINT "motivingo_user_points_edition_id_motivingo_editions_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."motivingo_editions"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "motivingo_user_points" ADD CONSTRAINT "motivingo_user_points_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_editions_tenant_id_idx" ON "motivingo_editions" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_editions_tenant_start_end_idx" ON "motivingo_editions" USING btree ("tenant_id","start_date","end_date");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_forum_comments_tenant_id_idx" ON "motivingo_forum_comments" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_forum_comments_transaction_created_at_idx" ON "motivingo_forum_comments" USING btree ("transaction_id","created_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_point_transactions_tenant_id_idx" ON "motivingo_point_transactions" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_point_transactions_edition_created_at_idx" ON "motivingo_point_transactions" USING btree ("edition_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "motivingo_point_transactions_user_edition_action_source_unique" ON "motivingo_point_transactions" USING btree ("user_id","edition_id","action","source_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_reward_claims_tenant_id_idx" ON "motivingo_reward_claims" USING btree ("tenant_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "motivingo_reward_claims_user_reward_unique" ON "motivingo_reward_claims" USING btree ("user_id","reward_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_rewards_tenant_id_idx" ON "motivingo_rewards" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_rewards_edition_threshold_idx" ON "motivingo_rewards" USING btree ("edition_id","points_threshold");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "motivingo_user_points_tenant_id_idx" ON "motivingo_user_points" USING btree ("tenant_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "motivingo_user_points_user_edition_unique" ON "motivingo_user_points" USING btree ("user_id","edition_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "motivingo_reward_claims_one_winner_per_reward" ON "motivingo_reward_claims" USING btree ("reward_id") WHERE (status = 'claimed');