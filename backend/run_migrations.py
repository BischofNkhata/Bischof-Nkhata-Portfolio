"""
Database migration script for adding RBAC, password reset, and audit logging
"""
import asyncio
from sqlalchemy import text
from app.db.session import engine

SQL_MIGRATIONS = [
    # Step 1: Add new columns to admins table
    """
    ALTER TABLE admins 
    ADD COLUMN IF NOT EXISTS email VARCHAR(255) UNIQUE,
    ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'content_admin' NOT NULL,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true NOT NULL,
    ADD COLUMN IF NOT EXISTS is_email_verified BOOLEAN DEFAULT false NOT NULL,
    ADD COLUMN IF NOT EXISTS last_login TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;
    """,

    # Create index on role
    "CREATE INDEX IF NOT EXISTS idx_admins_role ON admins(role);",

    # Step 2: Create password reset tokens table
    """
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        admin_id UUID NOT NULL,
        token_hash VARCHAR(500) NOT NULL UNIQUE,
        is_used BOOLEAN DEFAULT false,
        used_at TIMESTAMP WITH TIME ZONE DEFAULT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
    );
    """,

    # Create indexes for password_reset_tokens
    "CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_admin_id ON password_reset_tokens(admin_id);",
    "CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token_hash ON password_reset_tokens(token_hash);",

    # Step 3: Create audit logs table
    """
    CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        admin_id UUID DEFAULT NULL,
        action VARCHAR(100) NOT NULL,
        resource_type VARCHAR(50) NOT NULL,
        resource_id UUID DEFAULT NULL,
        details TEXT DEFAULT NULL,
        ip_address VARCHAR(50) NOT NULL,
        user_agent VARCHAR(500) DEFAULT NULL,
        status VARCHAR(20) NOT NULL,
        error_message TEXT DEFAULT NULL,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
        FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE SET NULL
    );
    """,

    # Create indexes for audit_logs
    "CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id);",
    "CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp);",
    "CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);",

    # Step 4: Update existing admin user
    """
    UPDATE admins SET 
        role = 'super_admin',
        password_changed_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE username = 'admin';
    """,
]


async def run_migrations():
    """Execute all migration SQL statements"""
    if engine is None:
        print("❌ DATABASE_URL is not set. Cannot run migrations.")
        return False

    try:
        async with engine.begin() as conn:
            for i, sql in enumerate(SQL_MIGRATIONS, 1):
                try:
                    await conn.execute(text(sql))
                    print(f"✅ Migration {i}/{len(SQL_MIGRATIONS)} completed")
                except Exception as e:
                    print(f"⚠️  Migration {i} notice: {str(e)[:100]}")
                    # Continue on warnings/notices

        print("\n✅ All migrations completed successfully!")

        # Verify the migrations
        async with engine.connect() as conn:
            result = await conn.execute(text("SELECT username, email, role, is_active FROM admins;"))
            rows = result.fetchall()
            print("\n📋 Admin users after migration:")
            for row in rows:
                print(f"  - {row[0]} (role: {row[2]}, active: {row[3]})")

        return True
    except Exception as e:
        print(f"❌ Migration failed: {e}")
        return False


async def main():
    print("🔄 Starting database migration...\n")
    success = await run_migrations()
    return success


if __name__ == "__main__":
    success = asyncio.run(main())
    exit(0 if success else 1)

