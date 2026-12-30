-- ============================================================================
-- BUNIYAAD SETU - Construction Marketplace Database Schema
-- Server: (localdb)\MSSQLLocalDB
-- Database: BuniyaadSetu
-- ============================================================================

-- ============================================================================
-- CREATE DATABASE
-- ============================================================================
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'BuniyaadSetu')
    CREATE DATABASE BuniyaadSetu;
GO

USE BuniyaadSetu;
GO

-- ============================================================================
-- DROP EXISTING OBJECTS (clean slate)
-- ============================================================================
IF OBJECT_ID('dbo.Favorites',         'U') IS NOT NULL DROP TABLE dbo.Favorites;
IF OBJECT_ID('dbo.Messages',          'U') IS NOT NULL DROP TABLE dbo.Messages;
IF OBJECT_ID('dbo.Notifications',     'U') IS NOT NULL DROP TABLE dbo.Notifications;
IF OBJECT_ID('dbo.Reviews',           'U') IS NOT NULL DROP TABLE dbo.Reviews;
IF OBJECT_ID('dbo.Payments',          'U') IS NOT NULL DROP TABLE dbo.Payments;
IF OBJECT_ID('dbo.Contracts',         'U') IS NOT NULL DROP TABLE dbo.Contracts;
IF OBJECT_ID('dbo.ContractorBids',    'U') IS NOT NULL DROP TABLE dbo.ContractorBids;
IF OBJECT_ID('dbo.HomeownerProjects', 'U') IS NOT NULL DROP TABLE dbo.HomeownerProjects;
IF OBJECT_ID('dbo.ContractorProfiles','U') IS NOT NULL DROP TABLE dbo.ContractorProfiles;
IF OBJECT_ID('dbo.Locations',         'U') IS NOT NULL DROP TABLE dbo.Locations;
IF OBJECT_ID('dbo.Users',             'U') IS NOT NULL DROP TABLE dbo.Users;
GO

-- ============================================================================
-- TABLE 1: Users
-- ============================================================================
CREATE TABLE Users (
    UserId           INT            PRIMARY KEY IDENTITY(1,1),
    FullName         NVARCHAR(100)  NOT NULL,
    Email            NVARCHAR(100)  UNIQUE NOT NULL,
    PhoneNumber      NVARCHAR(20)   NOT NULL,
    PasswordHash     NVARCHAR(MAX)  NOT NULL,
    UserType         NVARCHAR(20)   NOT NULL CHECK (UserType IN ('Homeowner','Contractor','Admin')),
    ProfilePictureUrl NVARCHAR(MAX) NULL,
    Bio              NVARCHAR(500)  NULL,
    IsVerified       BIT            NOT NULL DEFAULT 0,
    IsActive         BIT            NOT NULL DEFAULT 1,
    CreatedDate      DATETIME       NOT NULL DEFAULT GETDATE(),
    UpdatedDate      DATETIME       NOT NULL DEFAULT GETDATE()
);
GO

-- ============================================================================
-- TABLE 2: Locations
-- ============================================================================
CREATE TABLE Locations (
    LocationId   INT             PRIMARY KEY IDENTITY(1,1),
    CityName     NVARCHAR(100)   NOT NULL,
    AreaName     NVARCHAR(100)   NOT NULL,
    Latitude     DECIMAL(10,8)   NOT NULL DEFAULT 0,
    Longitude    DECIMAL(11,8)   NOT NULL DEFAULT 0,
    PostalCode   NVARCHAR(10)    NULL,
    State        NVARCHAR(50)    NULL,
    IsActive     BIT             NOT NULL DEFAULT 1,
    CreatedDate  DATETIME        NOT NULL DEFAULT GETDATE()
);
GO

-- ============================================================================
-- TABLE 3: ContractorProfiles
-- ============================================================================
CREATE TABLE ContractorProfiles (
    ContractorProfileId  INT             PRIMARY KEY IDENTITY(1,1),
    UserId               INT             NOT NULL,
    SpecializationType   NVARCHAR(100)   NOT NULL,
    YearsOfExperience    INT             NULL,
    LocationId           INT             NOT NULL,
    ServiceRadius        INT             NOT NULL DEFAULT 10,
    RatePerSquareFeet    DECIMAL(10,2)   NULL,
    CertificateOrLicense NVARCHAR(MAX)   NULL,
    AverageRating        DECIMAL(3,2)    NOT NULL DEFAULT 0,
    TotalProjectsCompleted INT           NOT NULL DEFAULT 0,
    IsAvailable          BIT             NOT NULL DEFAULT 1,
    UpdatedDate          DATETIME        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_ContractorProfiles_Users     FOREIGN KEY (UserId)     REFERENCES Users(UserId),
    CONSTRAINT FK_ContractorProfiles_Locations FOREIGN KEY (LocationId) REFERENCES Locations(LocationId)
);
GO

-- ============================================================================
-- TABLE 4: HomeownerProjects
-- ============================================================================
CREATE TABLE HomeownerProjects (
    ProjectId           INT             PRIMARY KEY IDENTITY(1,1),
    UserId              INT             NOT NULL,
    ProjectTitle        NVARCHAR(200)   NOT NULL,
    ProjectDescription  NVARCHAR(MAX)   NULL,
    LocationId          INT             NOT NULL,
    SquareFeet          INT             NOT NULL,
    ProjectType         NVARCHAR(100)   NULL,
    BudgetRange         NVARCHAR(50)    NULL,
    EstimatedDuration   NVARCHAR(50)    NULL,
    ProjectPhotos       NVARCHAR(MAX)   NULL,   -- JSON array of photo URLs
    VoiceNoteUrl        NVARCHAR(MAX)   NULL,   -- voice description audio
    Latitude            DECIMAL(10,8)   NULL,
    Longitude           DECIMAL(11,8)   NULL,
    Status              NVARCHAR(20)    NOT NULL DEFAULT 'Open'
        CHECK (Status IN ('Open','In Progress','Completed','Closed')),
    CreatedDate         DATETIME        NOT NULL DEFAULT GETDATE(),
    UpdatedDate         DATETIME        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_HomeownerProjects_Users     FOREIGN KEY (UserId)     REFERENCES Users(UserId),
    CONSTRAINT FK_HomeownerProjects_Locations FOREIGN KEY (LocationId) REFERENCES Locations(LocationId)
);
GO

-- ============================================================================
-- TABLE 5: ContractorBids
-- ============================================================================
CREATE TABLE ContractorBids (
    BidId                    INT             PRIMARY KEY IDENTITY(1,1),
    ProjectId                INT             NOT NULL,
    ContractorProfileId      INT             NOT NULL,
    QuotedPricePerSquareFeet DECIMAL(10,2)   NOT NULL,
    TotalEstimatedCost       DECIMAL(15,2)   NOT NULL,
    EstimatedDurationDays    INT             NULL,
    BidDescription           NVARCHAR(MAX)   NULL,
    BidType                  NVARCHAR(20)    NOT NULL DEFAULT 'WithMaterial'
        CHECK (BidType IN ('WithMaterial','LabourOnly')),
    CompletionDeadline       DATE            NULL,
    Status                   NVARCHAR(20)    NOT NULL DEFAULT 'Pending'
        CHECK (Status IN ('Pending','Accepted','Rejected','Completed')),
    BidDate                  DATETIME        NOT NULL DEFAULT GETDATE(),
    AcceptedDate             DATETIME        NULL,
    UpdatedDate              DATETIME        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_ContractorBids_Projects    FOREIGN KEY (ProjectId)           REFERENCES HomeownerProjects(ProjectId),
    CONSTRAINT FK_ContractorBids_Contractor  FOREIGN KEY (ContractorProfileId) REFERENCES ContractorProfiles(ContractorProfileId)
);
GO

-- ============================================================================
-- TABLE 6: Contracts
-- ============================================================================
CREATE TABLE Contracts (
    ContractId          INT             PRIMARY KEY IDENTITY(1,1),
    BidId               INT             NOT NULL,
    ProjectId           INT             NOT NULL,
    ContractorProfileId INT             NOT NULL,
    SignedDate          DATETIME        NOT NULL DEFAULT GETDATE(),
    StartDate           DATE            NULL,
    ExpectedEndDate     DATE            NULL,
    ActualEndDate       DATE            NULL,
    ContractAmount      DECIMAL(15,2)   NOT NULL,
    ContractStatus      NVARCHAR(20)    NOT NULL DEFAULT 'Active'
        CHECK (ContractStatus IN ('Active','Completed','Terminated','OnHold')),
    TermsAndConditions  NVARCHAR(MAX)   NULL,
    ContractDocumentUrl NVARCHAR(MAX)   NULL,
    CreatedDate         DATETIME        NOT NULL DEFAULT GETDATE(),
    UpdatedDate         DATETIME        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Contracts_Bids        FOREIGN KEY (BidId)               REFERENCES ContractorBids(BidId),
    CONSTRAINT FK_Contracts_Projects    FOREIGN KEY (ProjectId)           REFERENCES HomeownerProjects(ProjectId),
    CONSTRAINT FK_Contracts_Contractor  FOREIGN KEY (ContractorProfileId) REFERENCES ContractorProfiles(ContractorProfileId)
);
GO

-- ============================================================================
-- TABLE 7: Payments
-- ============================================================================
CREATE TABLE Payments (
    PaymentId            INT             PRIMARY KEY IDENTITY(1,1),
    ContractId           INT             NOT NULL,
    ProjectId            INT             NOT NULL,
    PaymentAmount        DECIMAL(15,2)   NOT NULL,
    PaymentPercentage    INT             NULL,
    PaymentStatus        NVARCHAR(20)    NOT NULL DEFAULT 'Pending'
        CHECK (PaymentStatus IN ('Pending','Completed','Failed','Cancelled')),
    MilestoneDescription NVARCHAR(500)   NULL,
    MilestonePercentage  INT             NULL,
    TransactionId        NVARCHAR(100)   NULL,
    PaymentDate          DATETIME        NULL,
    DueDate              DATE            NULL,
    CreatedDate          DATETIME        NOT NULL DEFAULT GETDATE(),
    UpdatedDate          DATETIME        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Payments_Contracts FOREIGN KEY (ContractId) REFERENCES Contracts(ContractId),
    CONSTRAINT FK_Payments_Projects  FOREIGN KEY (ProjectId)  REFERENCES HomeownerProjects(ProjectId)
);
GO

-- ============================================================================
-- TABLE 8: Reviews
-- ============================================================================
CREATE TABLE Reviews (
    ReviewId            INT             PRIMARY KEY IDENTITY(1,1),
    ContractId          INT             NOT NULL,
    ReviewerUserId      INT             NOT NULL,
    ContractorProfileId INT             NOT NULL,
    Rating              DECIMAL(3,2)    NOT NULL CHECK (Rating >= 0 AND Rating <= 5),
    ReviewText          NVARCHAR(MAX)   NULL,
    ReviewDate          DATETIME        NOT NULL DEFAULT GETDATE(),
    IsAnonymous         BIT             NOT NULL DEFAULT 0,
    CONSTRAINT FK_Reviews_Contracts   FOREIGN KEY (ContractId)          REFERENCES Contracts(ContractId),
    CONSTRAINT FK_Reviews_Reviewer    FOREIGN KEY (ReviewerUserId)      REFERENCES Users(UserId),
    CONSTRAINT FK_Reviews_Contractor  FOREIGN KEY (ContractorProfileId) REFERENCES ContractorProfiles(ContractorProfileId)
);
GO

-- ============================================================================
-- TABLE 9: Notifications
-- ============================================================================
CREATE TABLE Notifications (
    NotificationId      INT             PRIMARY KEY IDENTITY(1,1),
    UserId              INT             NOT NULL,
    NotificationType    NVARCHAR(50)    NULL,
    NotificationTitle   NVARCHAR(200)   NULL,
    NotificationMessage NVARCHAR(MAX)   NULL,
    RelatedProjectId    INT             NULL,
    RelatedBidId        INT             NULL,
    IsRead              BIT             NOT NULL DEFAULT 0,
    CreatedDate         DATETIME        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Notifications_Users    FOREIGN KEY (UserId)           REFERENCES Users(UserId),
    CONSTRAINT FK_Notifications_Projects FOREIGN KEY (RelatedProjectId) REFERENCES HomeownerProjects(ProjectId),
    CONSTRAINT FK_Notifications_Bids     FOREIGN KEY (RelatedBidId)     REFERENCES ContractorBids(BidId)
);
GO

-- ============================================================================
-- TABLE 10: Messages
-- ============================================================================
CREATE TABLE Messages (
    MessageId       INT             PRIMARY KEY IDENTITY(1,1),
    SenderId        INT             NOT NULL,
    ReceiverId      INT             NOT NULL,
    ProjectId       INT             NULL,
    BidId           INT             NULL,
    MessageContent  NVARCHAR(MAX)   NOT NULL,
    MessageType     NVARCHAR(20)    NOT NULL DEFAULT 'Text'
        CHECK (MessageType IN ('Text','Image','Audio','Document')),
    AttachmentUrl   NVARCHAR(MAX)   NULL,
    IsRead          BIT             NOT NULL DEFAULT 0,
    CreatedDate     DATETIME        NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Messages_Sender   FOREIGN KEY (SenderId)   REFERENCES Users(UserId),
    CONSTRAINT FK_Messages_Receiver FOREIGN KEY (ReceiverId) REFERENCES Users(UserId),
    CONSTRAINT FK_Messages_Projects FOREIGN KEY (ProjectId)  REFERENCES HomeownerProjects(ProjectId),
    CONSTRAINT FK_Messages_Bids     FOREIGN KEY (BidId)      REFERENCES ContractorBids(BidId)
);
GO

-- ============================================================================
-- TABLE 11: Favorites
-- ============================================================================
CREATE TABLE Favorites (
    FavoriteId          INT     PRIMARY KEY IDENTITY(1,1),
    HomeownerId         INT     NOT NULL,
    ContractorProfileId INT     NOT NULL,
    CreatedDate         DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Favorites_Homeowner   FOREIGN KEY (HomeownerId)         REFERENCES Users(UserId),
    CONSTRAINT FK_Favorites_Contractor  FOREIGN KEY (ContractorProfileId) REFERENCES ContractorProfiles(ContractorProfileId),
    CONSTRAINT UQ_Favorites             UNIQUE (HomeownerId, ContractorProfileId)
);
GO

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IX_Users_Email                   ON Users(Email);
CREATE INDEX IX_Users_PhoneNumber             ON Users(PhoneNumber);
CREATE INDEX IX_Users_UserType                ON Users(UserType);
CREATE INDEX IX_ContractorProfiles_UserId     ON ContractorProfiles(UserId);
CREATE INDEX IX_ContractorProfiles_LocationId ON ContractorProfiles(LocationId);
CREATE INDEX IX_HomeownerProjects_UserId      ON HomeownerProjects(UserId);
CREATE INDEX IX_HomeownerProjects_LocationId  ON HomeownerProjects(LocationId);
CREATE INDEX IX_HomeownerProjects_Status      ON HomeownerProjects(Status);
CREATE INDEX IX_ContractorBids_ProjectId      ON ContractorBids(ProjectId);
CREATE INDEX IX_ContractorBids_Status         ON ContractorBids(Status);
CREATE INDEX IX_Contracts_ProjectId           ON Contracts(ProjectId);
CREATE INDEX IX_Messages_SenderId             ON Messages(SenderId);
CREATE INDEX IX_Messages_ReceiverId           ON Messages(ReceiverId);
CREATE INDEX IX_Notifications_UserId          ON Notifications(UserId);
CREATE INDEX IX_Notifications_IsRead          ON Notifications(IsRead);
GO

-- ============================================================================
-- STORED PROCEDURES
-- ============================================================================

-- SP 1: Register User
CREATE OR ALTER PROCEDURE sp_RegisterUser
    @FullName    NVARCHAR(100),
    @Email       NVARCHAR(100),
    @PhoneNumber NVARCHAR(20),
    @UserType    NVARCHAR(20),
    @PasswordHash NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM Users WHERE Email = @Email)
    BEGIN
        SELECT -1 AS UserId, 'Email already exists' AS Message;
        RETURN;
    END
    INSERT INTO Users (FullName, Email, PhoneNumber, UserType, PasswordHash)
    VALUES (@FullName, @Email, @PhoneNumber, @UserType, @PasswordHash);
    SELECT SCOPE_IDENTITY() AS UserId, 'Success' AS Message;
END
GO

-- SP 2: Get Nearby Contractors
CREATE OR ALTER PROCEDURE sp_GetNearbyContractors
    @LocationId          INT,
    @SpecializationType  NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 50
        cp.ContractorProfileId,
        u.FullName, u.PhoneNumber, u.ProfilePictureUrl,
        cp.SpecializationType, cp.YearsOfExperience,
        cp.RatePerSquareFeet, cp.TotalProjectsCompleted,
        cp.AverageRating, cp.ServiceRadius,
        l.AreaName, l.CityName
    FROM ContractorProfiles cp
    INNER JOIN Users u      ON cp.UserId     = u.UserId
    INNER JOIN Locations l  ON cp.LocationId = l.LocationId
    WHERE cp.IsAvailable = 1
      AND u.IsActive = 1
      AND cp.LocationId = @LocationId
      AND (@SpecializationType IS NULL OR cp.SpecializationType = @SpecializationType)
    ORDER BY cp.AverageRating DESC, cp.TotalProjectsCompleted DESC;
END
GO

-- SP 3: Create Project
CREATE OR ALTER PROCEDURE sp_CreateProject
    @UserId             INT,
    @ProjectTitle       NVARCHAR(200),
    @ProjectDescription NVARCHAR(MAX),
    @LocationId         INT,
    @SquareFeet         INT,
    @ProjectType        NVARCHAR(100),
    @BudgetRange        NVARCHAR(50),
    @EstimatedDuration  NVARCHAR(50),
    @ProjectPhotos      NVARCHAR(MAX) = NULL,
    @VoiceNoteUrl       NVARCHAR(MAX) = NULL,
    @Latitude           DECIMAL(10,8) = NULL,
    @Longitude          DECIMAL(11,8) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO HomeownerProjects
        (UserId, ProjectTitle, ProjectDescription, LocationId, SquareFeet,
         ProjectType, BudgetRange, EstimatedDuration, ProjectPhotos, VoiceNoteUrl, Latitude, Longitude)
    VALUES
        (@UserId, @ProjectTitle, @ProjectDescription, @LocationId, @SquareFeet,
         @ProjectType, @BudgetRange, @EstimatedDuration, @ProjectPhotos, @VoiceNoteUrl, @Latitude, @Longitude);
    DECLARE @NewId INT = SCOPE_IDENTITY();
    SELECT hp.ProjectId, hp.UserId, hp.ProjectTitle, hp.ProjectDescription, hp.LocationId,
           hp.SquareFeet, hp.ProjectType, hp.BudgetRange, hp.EstimatedDuration,
           hp.ProjectPhotos, hp.Status, hp.CreatedDate,
           (SELECT COUNT(1) FROM ContractorBids cb WHERE cb.ProjectId = hp.ProjectId) AS BidsCount
    FROM HomeownerProjects hp WHERE hp.ProjectId = @NewId;
END
GO

-- SP 4: Submit Bid
CREATE OR ALTER PROCEDURE sp_SubmitBid
    @ProjectId               INT,
    @ContractorProfileId     INT,
    @QuotedPricePerSquareFeet DECIMAL(10,2),
    @BidType                 NVARCHAR(20),
    @EstimatedDurationDays   INT,
    @BidDescription          NVARCHAR(MAX),
    @CompletionDeadline      DATE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @SquareFeet INT;
    SELECT @SquareFeet = SquareFeet FROM HomeownerProjects WHERE ProjectId = @ProjectId;
    DECLARE @TotalEstimatedCost DECIMAL(15,2) = @SquareFeet * @QuotedPricePerSquareFeet;
    INSERT INTO ContractorBids
        (ProjectId, ContractorProfileId, QuotedPricePerSquareFeet, TotalEstimatedCost,
         BidType, EstimatedDurationDays, BidDescription, CompletionDeadline)
    VALUES
        (@ProjectId, @ContractorProfileId, @QuotedPricePerSquareFeet, @TotalEstimatedCost,
         @BidType, @EstimatedDurationDays, @BidDescription, @CompletionDeadline);
    SELECT SCOPE_IDENTITY() AS BidId, @TotalEstimatedCost AS TotalCost, 'Bid submitted successfully' AS Message;
END
GO

-- SP 5: Get Project With Bids
CREATE OR ALTER PROCEDURE sp_GetProjectWithBids
    @ProjectId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        hp.ProjectId, hp.ProjectTitle, hp.ProjectDescription,
        hp.SquareFeet, hp.ProjectType, hp.BudgetRange,
        hp.EstimatedDuration, hp.Status, hp.ProjectPhotos, hp.VoiceNoteUrl,
        u.FullName AS HomeownerName, u.PhoneNumber,
        l.AreaName, l.CityName
    FROM HomeownerProjects hp
    INNER JOIN Users u     ON hp.UserId     = u.UserId
    INNER JOIN Locations l ON hp.LocationId = l.LocationId
    WHERE hp.ProjectId = @ProjectId;

    SELECT
        cb.BidId, cb.QuotedPricePerSquareFeet, cb.TotalEstimatedCost,
        cb.BidType, cb.EstimatedDurationDays, cb.BidDescription,
        cb.Status, cb.BidDate,
        u.FullName AS ContractorName, u.PhoneNumber, u.ProfilePictureUrl,
        cp.SpecializationType, cp.YearsOfExperience, cp.AverageRating
    FROM ContractorBids cb
    INNER JOIN ContractorProfiles cp ON cb.ContractorProfileId = cp.ContractorProfileId
    INNER JOIN Users u               ON cp.UserId = u.UserId
    WHERE cb.ProjectId = @ProjectId
    ORDER BY cb.BidDate DESC;
END
GO

-- SP 6: Accept Bid and Create Contract
CREATE OR ALTER PROCEDURE sp_AcceptBidAndCreateContract
    @BidId          INT,
    @StartDate      DATE,
    @ExpectedEndDate DATE
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
            UPDATE ContractorBids
            SET Status = 'Accepted', AcceptedDate = GETDATE()
            WHERE BidId = @BidId;

            DECLARE @ProjectId INT, @ContractorProfileId INT, @TotalEstimatedCost DECIMAL(15,2);
            SELECT @ProjectId = ProjectId,
                   @ContractorProfileId = ContractorProfileId,
                   @TotalEstimatedCost  = TotalEstimatedCost
            FROM ContractorBids WHERE BidId = @BidId;

            INSERT INTO Contracts
                (BidId, ProjectId, ContractorProfileId, StartDate, ExpectedEndDate, ContractAmount)
            VALUES
                (@BidId, @ProjectId, @ContractorProfileId, @StartDate, @ExpectedEndDate, @TotalEstimatedCost);

            UPDATE HomeownerProjects
            SET Status = 'In Progress', UpdatedDate = GETDATE()
            WHERE ProjectId = @ProjectId;

        COMMIT TRANSACTION;
        SELECT SCOPE_IDENTITY() AS ContractId, 'Contract created successfully' AS Message;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT -1 AS ContractId, ERROR_MESSAGE() AS Message;
    END CATCH
END
GO

-- SP 7: Get Contractor Dashboard
CREATE OR ALTER PROCEDURE sp_GetContractorDashboard
    @UserId INT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @CpId INT;
    SELECT @CpId = ContractorProfileId FROM ContractorProfiles WHERE UserId = @UserId;

    SELECT cp.ContractorProfileId, u.FullName, u.PhoneNumber, u.ProfilePictureUrl,
           cp.SpecializationType, cp.AverageRating, cp.TotalProjectsCompleted,
           cp.RatePerSquareFeet, cp.IsAvailable,
           l.AreaName, l.CityName
    FROM ContractorProfiles cp
    INNER JOIN Users u     ON cp.UserId     = u.UserId
    INNER JOIN Locations l ON cp.LocationId = l.LocationId
    WHERE cp.ContractorProfileId = @CpId;

    SELECT COUNT(*) AS ActiveContracts
    FROM Contracts WHERE ContractorProfileId = @CpId AND ContractStatus = 'Active';

    SELECT COUNT(*) AS PendingBids
    FROM ContractorBids WHERE ContractorProfileId = @CpId AND Status = 'Pending';

    SELECT TOP 50
        hp.ProjectId, hp.ProjectTitle, hp.ProjectDescription, hp.SquareFeet, hp.BudgetRange,
        hp.ProjectType, hp.VoiceNoteUrl, hp.ProjectPhotos, hp.Status, hp.CreatedDate,
        l.AreaName, l.CityName,
        COUNT(cb.BidId) AS TotalBids
    FROM HomeownerProjects hp
    LEFT JOIN ContractorBids cb ON hp.ProjectId = cb.ProjectId AND cb.ContractorProfileId = @CpId
    INNER JOIN Locations l      ON hp.LocationId = l.LocationId
    WHERE hp.Status = 'Open'
    GROUP BY hp.ProjectId, hp.ProjectTitle, hp.ProjectDescription, hp.SquareFeet, hp.BudgetRange,
             hp.ProjectType, hp.VoiceNoteUrl, hp.ProjectPhotos, hp.Status, hp.CreatedDate,
             l.AreaName, l.CityName
    ORDER BY hp.CreatedDate DESC;
END
GO

-- SP 8: Get Homeowner Dashboard
CREATE OR ALTER PROCEDURE sp_GetHomeownerDashboard
    @UserId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        hp.ProjectId, hp.ProjectTitle, hp.SquareFeet,
        hp.Status, hp.ProjectPhotos, hp.CreatedDate,
        l.AreaName, l.CityName,
        COUNT(cb.BidId) AS BidsReceived
    FROM HomeownerProjects hp
    LEFT JOIN ContractorBids cb ON hp.ProjectId  = cb.ProjectId
    INNER JOIN Locations l      ON hp.LocationId = l.LocationId
    WHERE hp.UserId = @UserId
    GROUP BY hp.ProjectId, hp.ProjectTitle, hp.SquareFeet,
             hp.Status, hp.ProjectPhotos, hp.CreatedDate, l.AreaName, l.CityName
    ORDER BY hp.CreatedDate DESC;

    SELECT COUNT(*) AS CompletedProjects
    FROM HomeownerProjects WHERE UserId = @UserId AND Status = 'Completed';

    SELECT ISNULL(SUM(c.ContractAmount), 0) AS TotalSpent
    FROM Contracts c
    INNER JOIN HomeownerProjects hp ON c.ProjectId = hp.ProjectId
    WHERE hp.UserId = @UserId AND c.ContractStatus = 'Completed';
END
GO

-- SP 9: Add Review
CREATE OR ALTER PROCEDURE sp_AddReview
    @ContractId          INT,
    @ReviewerUserId      INT,
    @ContractorProfileId INT,
    @Rating              DECIMAL(3,2),
    @ReviewText          NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Reviews (ContractId, ReviewerUserId, ContractorProfileId, Rating, ReviewText)
    VALUES (@ContractId, @ReviewerUserId, @ContractorProfileId, @Rating, @ReviewText);

    UPDATE ContractorProfiles
    SET AverageRating = (SELECT AVG(Rating) FROM Reviews WHERE ContractorProfileId = @ContractorProfileId),
        UpdatedDate   = GETDATE()
    WHERE ContractorProfileId = @ContractorProfileId;

    SELECT 'Review added successfully' AS Message;
END
GO

-- SP 10: Search Projects
CREATE OR ALTER PROCEDURE sp_SearchProjects
    @LocationId    INT           = NULL,
    @ProjectType   NVARCHAR(100) = NULL,
    @MinSquareFeet INT           = 0,
    @MaxSquareFeet INT           = 999999,
    @PageNumber    INT           = 1,
    @PageSize      INT           = 10
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @SkipRows INT = (@PageNumber - 1) * @PageSize;
    SELECT
        hp.ProjectId, hp.ProjectTitle, hp.ProjectDescription,
        hp.SquareFeet, hp.ProjectType, hp.BudgetRange,
        hp.EstimatedDuration, hp.Status, hp.VoiceNoteUrl, hp.CreatedDate,
        u.FullName AS HomeownerName,
        l.AreaName, l.CityName,
        COUNT(cb.BidId) AS BidsReceived
    FROM HomeownerProjects hp
    INNER JOIN Users u     ON hp.UserId     = u.UserId
    INNER JOIN Locations l ON hp.LocationId = l.LocationId
    LEFT JOIN ContractorBids cb ON hp.ProjectId = cb.ProjectId
    WHERE hp.Status = 'Open'
      AND (@LocationId   IS NULL OR hp.LocationId   = @LocationId)
      AND (@ProjectType  IS NULL OR hp.ProjectType  = @ProjectType)
      AND hp.SquareFeet BETWEEN @MinSquareFeet AND @MaxSquareFeet
    GROUP BY hp.ProjectId, hp.ProjectTitle, hp.ProjectDescription,
             hp.SquareFeet, hp.ProjectType, hp.BudgetRange,
             hp.EstimatedDuration, hp.Status, hp.VoiceNoteUrl, hp.CreatedDate,
             u.FullName, l.AreaName, l.CityName
    ORDER BY hp.CreatedDate DESC
    OFFSET @SkipRows ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- SP 11: Get Contractor Profile with Reviews
CREATE OR ALTER PROCEDURE sp_GetContractorProfile
    @ContractorProfileId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        cp.ContractorProfileId, u.FullName, u.Email, u.PhoneNumber,
        u.ProfilePictureUrl, u.Bio,
        cp.SpecializationType, cp.YearsOfExperience, cp.RatePerSquareFeet,
        cp.TotalProjectsCompleted, cp.AverageRating,
        cp.ServiceRadius, cp.IsAvailable,
        l.AreaName, l.CityName
    FROM ContractorProfiles cp
    INNER JOIN Users u     ON cp.UserId     = u.UserId
    INNER JOIN Locations l ON cp.LocationId = l.LocationId
    WHERE cp.ContractorProfileId = @ContractorProfileId;

    SELECT
        r.ReviewId, r.Rating, r.ReviewText, r.ReviewDate,
        CASE WHEN r.IsAnonymous = 1 THEN 'Anonymous' ELSE u.FullName END AS ReviewerName
    FROM Reviews r
    INNER JOIN Users u ON r.ReviewerUserId = u.UserId
    WHERE r.ContractorProfileId = @ContractorProfileId
    ORDER BY r.ReviewDate DESC;
END
GO

-- SP 12: Record Payment
CREATE OR ALTER PROCEDURE sp_RecordPayment
    @ContractId          INT,
    @ProjectId           INT,
    @PaymentAmount       DECIMAL(15,2),
    @PaymentPercentage   INT,
    @MilestoneDescription NVARCHAR(500),
    @MilestonePercentage INT,
    @TransactionId       NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO Payments
        (ContractId, ProjectId, PaymentAmount, PaymentPercentage, PaymentStatus,
         MilestoneDescription, MilestonePercentage, TransactionId, PaymentDate)
    VALUES
        (@ContractId, @ProjectId, @PaymentAmount, @PaymentPercentage, 'Completed',
         @MilestoneDescription, @MilestonePercentage, @TransactionId, GETDATE());
    SELECT SCOPE_IDENTITY() AS PaymentId, 'Payment recorded successfully' AS Message;
END
GO

-- ============================================================================
-- SAMPLE DATA
-- ============================================================================
INSERT INTO Locations (CityName, AreaName, Latitude, Longitude, PostalCode, State) VALUES
('Varanasi', 'Shivpur',      25.3176, 82.9739, '221003', 'Uttar Pradesh'),
('Varanasi', 'Lanka',        25.2677, 82.9913, '221005', 'Uttar Pradesh'),
('Varanasi', 'Sigra',        25.3237, 82.9876, '221010', 'Uttar Pradesh'),
('Varanasi', 'Cantt',        25.3014, 82.9594, '221002', 'Uttar Pradesh'),
('Delhi',    'Dwarka',       28.5921, 77.0460, '110075', 'Delhi'),
('Delhi',    'Noida Sec-62', 28.6268, 77.3645, '201309', 'Uttar Pradesh'),
('Mumbai',   'Andheri',      19.1136, 72.8697, '400053', 'Maharashtra');
GO

PRINT '================================================';
PRINT 'BuniyaadSetu database created successfully!';
PRINT '================================================';
PRINT 'Tables  : 11';
PRINT 'SPs     : 12';
PRINT 'Indexes : 15';
PRINT 'Sample locations inserted: 7';
PRINT '================================================';
